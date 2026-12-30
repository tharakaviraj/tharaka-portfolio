import ArticlePage from '../../components/article-page';

export default function StaticSiteSecurityArticle() {
  return (
    <ArticlePage category="WEB SECURITY" title="A practical security baseline for static portfolio sites." summary="Static hosting reduces the amount of server-side code you need to operate, but your browser-facing content and any serverless endpoints still deserve careful security controls.">
      <h2>Start with a small attack surface</h2>
      <p>A portfolio site usually needs public pages, static assets and a small number of serverless endpoints. Keep the public surface limited to those features. Avoid adding databases, privileged APIs or third-party scripts unless there is a clear requirement.</p>
      <h2>Set browser security headers</h2>
      <p>Use a restrictive Content Security Policy that describes where scripts, styles, images and network requests may load from. Add protections such as <code>X-Content-Type-Options: nosniff</code>, a strict referrer policy and frame restrictions. Test the policy after every change because a policy that is too restrictive can also break legitimate features.</p>
      <h2>Keep secrets on the server</h2>
      <p>Never put provider API keys, database credentials, private tokens or customer information in client-side JavaScript or committed source files. Use environment bindings or managed secrets for server-side functions. The browser should receive only the minimum data needed to render the interface.</p>
      <h2>Validate every serverless request</h2>
      <ul><li>Accept only the HTTP methods and content types that the endpoint needs.</li><li>Validate field types, lengths and allowed values on the server.</li><li>Apply request-size limits and rate limiting where appropriate.</li><li>Return generic errors to visitors; keep internal diagnostics out of public responses.</li><li>Do not trust a hidden form field or client-side validation as a security boundary.</li></ul>
      <h2>Test the deployed site</h2>
      <p>Check the real response headers, test navigation on small screens, run browser smoke tests and review dependency alerts. A passing local build does not prove that every deployed endpoint is healthy, so verify the public deployment as a separate step.</p>
      <p className="article-callout">A safer static site is not built by adding every available security product. It is built by keeping the design simple, limiting privileges and verifying the controls that are actually deployed.</p>
    </ArticlePage>
  );
}
