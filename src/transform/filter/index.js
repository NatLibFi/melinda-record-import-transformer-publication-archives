import createDebugLogger from 'debug';

import { generateSID } from '../convert/common/generateSystemFields.js';
import { getInputFields, createValueInterface, getRecordFiletype } from '../convert/util/index.js';
import { filterByFileType } from './filterByFileType.js';
import { filterByIsbnIdentifier } from './filterByIsbnIdentifier.js';
import { filterByIssuedYear } from './filterByIssuedYear.js';
import { filterByMaterialType } from './filterByMaterialType.js';

/**
 * Filter generator
 * @param {string} harvestSource Source where record was harvested
 * @param {object} record record transformed from XML to JS object
 * @param {[]string} applyFilters array of filter names to apply
 * @param {object} filterConfig configuration object containing filter specific configurations
 * @return object containing fieldValueInterface (for interacting with record) and commonErrorPayload to use for producing debugging information
 */
export default (harvestSource, record, filterConfigs = []) => {
  const debug = createDebugLogger('@natlibfi/melinda-record-import/transformer-dc:filter');
  debug('Staring to define and apply filter configuration');

  const isbnFilterConf = filterConfigs.find((filter) => filter.type === 'isbn') ?? { active: false };
  const issuedYearConf = filterConfigs.find((filter) => filter.type === 'issuedYear') ?? { active: false };
  const fileTypeConf = filterConfigs.find((filter) => filter.type === 'fileType') ?? { active: false };
  const materialTypeConf = filterConfigs.find((filter) => filter.type === 'materialType') ?? { active: false };
  debug(
    `Configured filters: isbn ${isbnFilterConf.active}, issued year ${issuedYearConf.active}, file type ${fileTypeConf.active}, material type ${materialTypeConf.active}`,
  );

  const inputFields = getInputFields(record);
  const fieldValueInterface = createValueInterface(inputFields);
  const { getFieldValues } = fieldValueInterface;

  // Information required for filtering records
  const titleValues = getFieldValues('dc.title');
  const title = titleValues.length > 0 ? titleValues[0] : '';
  const identifiers = [
    getFieldValues('dc.identifier.isbn'),
    getFieldValues('dc.identifier.uri'),
    getFieldValues('dc.source.identifier'),
    getFieldValues('dc.identifier.urn'),
    generateSID(harvestSource, fieldValueInterface, true),
  ].flat();

  // NB: filter definitions have following attributes:
  // - name -> name of the filter that is used when selecting filters to be applied based on config
  // - filter -> filtering function

  // Only some filters require config during initialization
  const availableFilters = {
    raw: [filterByFileType(fileTypeConf)],
    interface: [
      filterByMaterialType(materialTypeConf),
      filterByIsbnIdentifier(isbnFilterConf),
      filterByIssuedYear(issuedYearConf),
    ],
  };

  // Use only filters that are defined in config
  const selectedFilters = {
    raw: availableFilters.raw.filter((f) => f),
    interface: availableFilters.interface.filter((f) => f),
  };

  const selectedFiltersNames = Object.keys(selectedFilters)
    .map((filterType) => {
      const filterNames = selectedFilters[filterType].map((f) => f.name);
      return filterNames;
    })
    .flat();

  debug(`Following filters will be applied before transformation: ${JSON.stringify(selectedFiltersNames)}`);

  // Apply filters
  const debugInfo = { identifiers, title };
  selectedFilters.raw.forEach((f) => f.filter(record, debugInfo));
  selectedFilters.interface.forEach((f) => f.filter(fieldValueInterface, debugInfo));

  // Parse filetype. Note that this should not be done before applying filters since records without kk:file-tag may also be filtered.
  const filetype = getRecordFiletype(record);

  return {
    fieldValueInterface,
    filetype,
    commonErrorPayload: { title, identifiers },
  };
};
