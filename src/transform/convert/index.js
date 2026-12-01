import { MarcRecord } from '@natlibfi/marc-record';
import moment from 'moment';

import { generate020, generate024, generate040, generate041, generate042 } from './common/generate0xx.js';
import { generate100, generate110 } from './common/generate1xx.js';
import { generate245, generate246, generate250, generate264 } from './common/generate2xx.js';
import { generate300, generate336, generate337, generate338, generate341 } from './common/generate3xx.js';
import { generate490 } from './common/generate4xx.js';
import { generate500, generate502, generate506, generate540, generate594 } from './common/generate5xx.js';
import { generate648, generate650, generate651, generate653, generate655 } from './common/generate6xx.js';
import { generate700, generate710, generate776 } from './common/generate7xx.js';
import { generate856, generate884 } from './common/generate8xx.js';
import { generate946 } from './common/generate9xx.js';
import { generate007, generate008, generateLDR } from './common/generateControlFields.js';
import { generateSID, generateLOW } from './common/generateSystemFields.js';
import { getLanguage } from './util/index.js';

/**
 * Generates MarcRecord using common field generations.
 * @param {object} conversionConfig Config object containing following attributes:
 * - harvestSource Source where record was harvested from
 * - fieldValueInterface interface containing getFieldValues and getFields functions
 * - filetype o
 * - convertOpts Options to control conversion (e.g., moment mock for automated tests)
 * - numberOfFiles represents number of kk:file tags within the record metadata
 * @return Newly generated MarcRecord object
 */
export default ({ harvestSource, fieldValueInterface, filetype, convertOpts = {}, numberOfFiles = 1 }) => {
  const momentSource = convertOpts.moment || moment;
  const titleLanguage = getLanguage(fieldValueInterface);

  const marcRecord = new MarcRecord();
  marcRecord.leader = generateLDR();

  const fields = [
    generate007(),
    generate008(fieldValueInterface, titleLanguage, momentSource),
    generate020(fieldValueInterface, filetype),
    generate024(fieldValueInterface),
    generate040(),
    generate041(fieldValueInterface),
    generate042(),
    generate100(fieldValueInterface),
    generate110(fieldValueInterface),
    generate245(fieldValueInterface),
    generate246(fieldValueInterface),
    generate250(fieldValueInterface),
    generate264(fieldValueInterface, titleLanguage),
    generate300(fieldValueInterface, numberOfFiles),
    generate336(),
    generate337(),
    generate338(),
    generate341(fieldValueInterface),
    generate490(fieldValueInterface),
    generate500(fieldValueInterface),
    generate502(fieldValueInterface),
    generate506(fieldValueInterface),
    generate540(fieldValueInterface),
    generate594(),
    generate648(fieldValueInterface),
    generate650(fieldValueInterface),
    generate651(fieldValueInterface),
    generate653(fieldValueInterface),
    generate655(fieldValueInterface),
    generate700(fieldValueInterface),
    generate710(fieldValueInterface),
    generate776(fieldValueInterface),
    generate856(fieldValueInterface),
    generate946(fieldValueInterface),
    generateSID(harvestSource, fieldValueInterface),
    generateLOW(),
  ]
    // Remove undefined values
    .filter((v) => v)
    .flat();

  // Add generated fields to record
  fields.forEach((f) => marcRecord.insertField(f));

  // NB: f884 includes hash generation so it is generated last
  marcRecord.insertFields(generate884(harvestSource, momentSource, marcRecord));
  return marcRecord.toObject();
};
