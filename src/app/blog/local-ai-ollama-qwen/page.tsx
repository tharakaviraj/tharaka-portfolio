import ArticlePage from '../../components/article-page';

export default function LocalAiArticle() {
  return (
    <ArticlePage category="LOCAL AI" title="Running local AI workflows with Ollama and Qwen." summary="Local inference can make experimentation more private and controllable. The best setup starts with a clear task and a model that fits the hardware and memory budget.">
      <h2>Choose the task before the model</h2>
      <p>Decide whether the workflow needs chat, code assistance, document summaries, classification or structured output. Model size, quantisation, context length and hardware memory all affect responsiveness. A larger model is not automatically the best fit for a local workstation.</p>
      <h2>Keep the inference service local</h2>
      <p>Ollama provides a local model runtime and a local HTTP interface. When testing, bind the service to the loopback interface unless remote access is deliberately required. Do not expose a local inference API directly to the public internet without a deliberate authentication, network and abuse-control design.</p>
      <h2>Use a thin application layer</h2>
      <p>A small FastAPI service can validate the incoming request, select an allowed model and pass the prompt to the local runtime. The browser should call the application layer rather than receiving machine-level configuration or secrets. Keep timeouts and message sizes bounded so a long prompt cannot tie up the service indefinitely.</p>
      <h2>Build a repeatable workflow</h2>
      <ul><li>Record the model name and quantisation used for an experiment.</li><li>Keep a small set of representative prompts for regression testing.</li><li>Separate model output from trusted application instructions.</li><li>Handle unavailable models and runtime errors with clear user-facing feedback.</li><li>Do not send private documents to external providers unless the user has chosen that data flow.</li></ul>
      <h2>Know when to use a hosted model</h2>
      <p>Hosted providers can be useful when a task needs a model that exceeds local hardware limits. Keep provider keys server-side, explain which provider receives the prompt and avoid silently mixing local and remote inference.</p>
      <p className="article-callout">A useful local AI setup is not just a model running on a PC. It is a controlled workflow with clear data boundaries, realistic performance expectations and repeatable tests.</p>
    </ArticlePage>
  );
}
