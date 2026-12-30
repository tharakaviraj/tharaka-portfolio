import ArticlePage from '../../components/article-page';

export default function IsolatedCybersecurityLabArticle() {
  return (
    <ArticlePage category="CYBERSECURITY" title="Building an isolated cybersecurity practice lab." summary="A well-separated learning environment lets you study operating systems, network behaviour and defensive controls without putting unrelated devices at risk.">
      <h2>Define the permitted environment</h2>
      <p>Use only systems you own or have explicit permission to test. For learning, prefer intentionally vulnerable training images and purpose-built platforms. Never point scanning or exploitation tools at public addresses just because they are reachable.</p>
      <h2>Separate virtual machines from your home network</h2>
      <p>In VirtualBox, choose an isolated or host-only network for lab exercises when internet access is not required. Avoid bridged networking for vulnerable targets. Keep shared folders, clipboard sharing and drag-and-drop disabled unless a specific exercise needs them.</p>
      <h2>Use snapshots and clear lab notes</h2>
      <ul><li>Take a clean snapshot before changing a virtual machine.</li><li>Record the lab objective, virtual network mode and expected result.</li><li>Keep target machines separated from personal files and everyday accounts.</li><li>Revert the machine after an exercise if its state is no longer trusted.</li></ul>
      <h2>Practise network concepts safely</h2>
      <p>Cisco Packet Tracer is useful for learning addressing, switching, routing and segmentation without connecting experimental devices to a live network. For guided security exercises, use authorised environments such as Hack The Box and TryHackMe within their stated rules.</p>
      <h2>Include defensive learning</h2>
      <p>For each exercise, write down what was observed, why a control mattered and how a system owner could reduce the risk. Learning to identify a weakness is only one part of the work; understanding remediation and verification is equally important.</p>
      <p className="article-callout">A good lab has a clear boundary. If you cannot explain which machines are in scope and how they are isolated, do not start the exercise.</p>
    </ArticlePage>
  );
}
