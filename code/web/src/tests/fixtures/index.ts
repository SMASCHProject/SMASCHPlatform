// Shared test fixtures. Each builder is a thin function over a valid default with shallow-merged
// overrides. Two families:
//   - remote `r…` builders (rFile, rSchool, rUser, rTab, …) — the `R…` CMS shapes a mapper consumes;
//   - domain builders (teacher, pupil, admin, school) — the mapped shapes a hook, component or
//     permission helper consumes.
//
// There is no seed-data loader and no shared type contract with `../smasch-cms`; the remote
// defaults are hand-written from the CMS component/schema JSON (the read-only source of truth) plus
// real API responses. Keep field names, enum values and populated relations grounded in those.
export { rContact } from './rContact';
export { rFaq } from './rFaq';
export { rFile } from './rFile';
export { rLanguage } from './rLanguage';
export { rProtopractice } from './rProtopractice';
export { rProtopracticeTemplate } from './rProtopracticeTemplate';
export { rSchool } from './rSchool';
export { rSubject } from './rSubject';
export { rTab } from './rTab';
export { rOwner, rUser } from './rUser';
export { school } from './school';
export { admin, pupil, teacher } from './user';
