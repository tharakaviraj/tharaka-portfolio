import SitePage from '../components/site-page';
import StatusDashboard from './status-dashboard';

export default function StatusPage() {
  return (
    <SitePage eyebrow="Operations / Public health checks" title="Live system status." description="A small public dashboard that checks whether selected portfolio services respond over HTTPS. It refreshes automatically and does not expose internal infrastructure details.">
      <StatusDashboard />
    </SitePage>
  );
}
