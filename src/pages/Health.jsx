import { useStore } from '../lib/store.jsx';
import { useI18n } from '../lib/i18n.jsx';
import HealthPage from '../components/HealthPage.jsx';
export default function Health(){const {state}=useStore();const {lang}=useI18n();
 return <HealthPage ar={lang==='ar'} kids={state.children.map(c=>({id:c.id,name:c.name,dob:c.birthDate}))}/>;}
