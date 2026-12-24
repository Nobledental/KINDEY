import ClearwaterDemoPage, { ClearwaterDemoPageProps } from './demo/ClearwaterDemoPage';

export default function App(props: ClearwaterDemoPageProps = {}) {
  return <ClearwaterDemoPage {...props} />;
}

export { OrganExplorer, buildOrganExplorerJsonLd } from './components/organ';
export type {
  KidneyExplorerSnapshot,
  OrganExplorerMode,
  OrganExplorerProps,
  OrganHospitalInfo,
  OrganId,
  OrganLabServiceItem,
  OrganReviewMeta,
  OrganScale,
  PrefilledLabs,
} from './types/organExplorer';
export { KidneyExplorer3D } from './components/kidney';
export type {
  BookingContext,
  HospitalLabService,
  KidneyExplorer3DProps,
  OneCerebroKidneyAiApi,
  SpecialtyDoctor,
} from './components/kidney';
