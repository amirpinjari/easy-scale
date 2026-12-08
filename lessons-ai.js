/* AI Systems chapter. Same format as lessons2.js. Coordinates are
   screen-aligned: x → right (about -8..8), y → down (about -4..4). */
(function () {
  const E = (kind, x, y, label, extra = {}) => ({ kind, x, y, label, ...extra });
  const L = (from, to, extra = {}) => ({ from, to, ...extra });
  const T = (text, tone = 'sand') => ({ text, tone });
  const tags = (...t) => ({ tags: t });
  const st = (short, chapter, title, body, o, scene) => ({ short, chapter, title, body, ...o, scene });
  const recap = (items) => [`<ul class="takeaways">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`];
  const nextUp = (t) => ({ kind: 'next', text: `Next up: <b>${t}</b>.` });
  const users = (x = -7, y = 0, extra) => E('users', x, y, 'Users', extra);
  const llm = (x = 3, y = 0, label = 'LLM', extra) => E('big', x, y, label, extra);
  const R = {};

  // ======================= HOW LLMS WORK =======================
  R['llm-basics'] = {
    subtitle: 'Tokens in, tokens out: what a model call really is, and what it costs.',
    tags: [['Beginner', 'mint'], ['~6 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res'],
    steps: [
      st('Tokens', 'concept', 'Text becomes tokens', ['A model never sees letters. Your text is split into <span class="term">tokens</span>, chunks of about 4 characters of English, and each token becomes a number.',
        'Everything about an LLM is measured in tokens: price, speed and how much it can read at once.'],
        { metrics: { 'Prompt': '1,200 tokens', 'Words': '≈ 900' }, changes: ['+ App', '+ Tokenizer'], callout: { kind: 'insight', text: 'Rule of thumb: 1,000 tokens ≈ 750 English words.' } },
        { entities: { app: E('client', -6, 0, 'Your app'), tok: E('box', -1, 0, 'Tokenizer', tags(T('"hello world" → [15339, 1917]', 'blue'))) }, links: { a: L('app', 'tok') }, flows: [{ route: ['app', 'tok'], rate: 2, speed: 0.9 }] }),
      st('Generate', 'concept', 'One token at a time', ['The model reads all input tokens, then predicts the <b>next</b> token. That token is appended and the model predicts again, over and over until it stops.',
        'Reading the prompt is fast and parallel. Writing the answer is sequential, so output length drives latency.'],
        { metrics: { 'Time to first token': '300 ms', 'Output speed': '60 tok/s' }, changes: ['+ LLM', '~ Streaming answer back'] },
        { entities: { app: E('client', -6, 0, 'Your app'), tok: E('box', -2, 0, 'Tokenizer', { state: 'dim' }), m: llm(3, 0, 'LLM', tags(T('predict next token', 'violet'))) }, links: { a: L('app', 'tok'), b: L('tok', 'm') }, flows: [{ route: ['app', 'tok', 'm'], bounce: true, rate: 3, speed: 1.2, size: 4 }] }),
      st('Context', 'technique', 'The context window', ['The <span class="term">context window</span> is the most tokens a model can handle in one call: system prompt, history, documents <b>and</b> its own answer together.',
        'Go over it and the call fails or old messages get dropped. Long chats need trimming or summarising.'],
        { metrics: { 'Window': '200K tokens', 'Used': '180K' }, bad: ['Used'], callout: { kind: 'warn', text: 'More context is slower and more expensive, even when it fits. Send only what helps.' } },
        { entities: { app: E('client', -6, 0, 'Your app'), h: E('db', -2, -3.5, 'Chat history', tags(T('growing', 'amber'))), m: llm(3, 0, 'LLM', tags(T('window nearly full', 'red'))) }, links: { a: L('app', 'm'), b: L('h', 'app', { style: 'dashed' }) }, flows: [{ route: ['h', 'app', 'm'], rate: 4, speed: 0.8 }] }),
      st('Sampling', 'technique', 'Temperature and sampling', ['The model outputs a probability for every possible next token. <span class="term">Temperature</span> controls how adventurous the pick is.',
        '<b>0</b> gives near-identical answers each time, good for extraction and code. <b>Higher</b> gives variety, good for brainstorming.'],
        { metrics: { 'Temperature': '0.2', 'Use': 'extraction' }, good: ['Temperature'] },
        { entities: { m: llm(-3, 0, 'LLM'), a: E('box', 4, -3, '"Paris"', tags(T('92%', 'green'))), b: E('box', 4, 0, '"the"', tags(T('5%', 'amber'))), c: E('box', 4, 3, '"France"', tags(T('3%', 'sand'))) }, links: { x: L('m', 'a'), y: L('m', 'b', { style: 'dashed' }), z: L('m', 'c', { style: 'dashed' }) }, flows: [{ route: ['m', ['a', 'b', 'c']], pick: 'weighted', weights: { a: 90, b: 6, c: 4 }, rate: 3 }] }),
      st('Cost', 'technique', 'Cost and latency', ['You pay per token, and <b>output tokens cost several times more</b> than input tokens. A call with a 2,000-token prompt and a 500-token answer is billed for both.',
        'Latency is roughly <b>time to first token + output tokens ÷ speed</b>. A long answer is slow no matter how short the prompt.'],
        { metrics: { 'Input': '2K tok', 'Output': '500 tok', 'Latency': '≈ 8.3 s' }, bad: ['Latency'], callout: { kind: 'tip', text: 'To save time and money: trim the prompt, ask for shorter answers, and use a smaller model for easy tasks.' } },
        { entities: { app: E('client', -6, 0, 'Your app'), m: llm(0, 0, 'LLM'), bill: E('store', 5.5, -2.5, 'Bill', tags(T('in + out tokens', 'amber'))), t: E('box', 5.5, 2.5, 'Clock', tags(T('first token + stream', 'blue'))) }, links: { a: L('app', 'm'), b: L('m', 'bill', { style: 'dashed' }), c: L('m', 't', { style: 'dashed' }) }, flows: [{ route: ['app', 'm'], bounce: true, rate: 3, speed: 1.1, size: 4 }, { route: ['m', ['bill', 't']], pick: 'rr', kind: 'msg', rate: 2 }] }),
      st('Recap', 'recap', 'What a model call is', recap(['Text → tokens; cost and limits are in tokens.', 'Input is read in parallel; output is generated one token at a time.', 'The context window holds prompt + history + answer.', 'Temperature trades consistency for variety.', 'Output tokens cost the most and drive latency.']), { callout: nextUp('Vector Databases'), metrics: {} },
        { entities: { app: E('client', -6, 0, 'Your app'), tok: E('box', -2, 0, 'Tokenizer'), m: llm(3, 0) }, links: { a: L('app', 'tok'), b: L('tok', 'm') }, flows: [{ route: ['app', 'tok', 'm'], bounce: true, rate: 2 }] }),
    ],
  };

  // ======================= VECTOR DATABASES =======================
  R['vector-db'] = {
    subtitle: 'Search by meaning, not keywords: embeddings and nearest-neighbour indexes.',
    tags: [['Intermediate', 'violet'], ['~6 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'hit'],
    steps: [
      st('Embeddings', 'concept', 'Meaning as a list of numbers', ['An <span class="term">embedding model</span> turns text into a vector, say 1,024 numbers. Texts with similar meaning land close together.',
        '"How do I reset my password?" and "forgot login" share no words, but their vectors are neighbours.'],
        { metrics: { 'Dimensions': '1,024', 'Size': '4 KB / vector' }, changes: ['+ Embedding model'] },
        { entities: { d: E('store', -6, 0, 'Documents'), em: E('server', 0, 0, 'Embed model'), v: E('box', 5.5, 0, 'Vectors', tags(T('[0.12, -0.8, …]', 'blue'))) }, links: { a: L('d', 'em'), b: L('em', 'v') }, flows: [{ route: ['d', 'em', 'v'], rate: 3 }] }),
      st('Similarity', 'concept', 'Closeness = similarity', ['To compare two vectors we use <span class="term">cosine similarity</span>: 1 means same direction (same meaning), 0 means unrelated.',
        'Search becomes: embed the query, then find the stored vectors with the highest score.'],
        { metrics: { 'password ↔ login': '0.86', 'password ↔ pizza': '0.04' }, good: ['password ↔ login'] },
        { entities: { q: E('client', -6, 0, 'Query'), a: E('box', 3, -3, 'reset password', tags(T('0.91', 'green'))), b: E('box', 3, 0, 'forgot login', tags(T('0.86', 'green'))), c: E('box', 3, 3, 'pizza menu', tags(T('0.04', 'red'))) }, links: { x: L('q', 'a'), y: L('q', 'b'), z: L('q', 'c', { style: 'dashed' }) }, flows: [{ route: ['q', ['a', 'b']], pick: 'rr', bounce: true, rate: 2 }] }),
      st('Brute force', 'problem', 'Comparing everything is too slow', ['With 10 million vectors, scoring the query against every one costs billions of multiplications per search.',
        'Exact search is fine for thousands of vectors. Past that, we need an index.'],
        { metrics: { 'Vectors': '10M', 'Latency': '2 s' }, bad: ['Latency'] },
        { entities: { q: E('client', -6, 0, 'Query'), s: E('server', -1, 0, 'Scan all'), db: E('db', 5, 0, '10M vectors', tags(T('full scan', 'red'))) }, links: { a: L('q', 's'), b: L('s', 'db') }, flows: [{ route: ['q', 's', 'db'], bounce: true, rate: 1, speed: 0.4 }] }),
      st('ANN index', 'technique', 'Approximate nearest neighbours', ['An <span class="term">ANN</span> index such as <b>HNSW</b> builds a graph of neighbours. A search hops through the graph toward the query and checks only a few thousand vectors.',
        'You trade a little recall (maybe 98% instead of 100%) for a huge speed-up.'],
        { metrics: { 'Latency': '10 ms', 'Recall': '98%' }, good: ['Latency'], callout: { kind: 'tip', text: 'Options: pgvector inside Postgres, OpenSearch for hybrid keyword + vector, or a managed store like Pinecone.' } },
        { entities: { q: E('client', -6, 0, 'Query'), s: E('server', -1, 0, 'Search'), db: E('store', 5, 0, 'HNSW index', tags(T('graph hops', 'green'))) }, links: { a: L('q', 's'), b: L('s', 'db') }, flows: [{ route: ['q', 's', 'db'], bounce: true, rate: 3, speed: 1.2 }] }),
      st('Filters', 'technique', 'Metadata filters and hybrid search', ['Real queries combine meaning with rules: "only this customer\'s docs, from the last year". Store metadata next to each vector and filter during search.',
        '<b>Hybrid</b> search mixes keyword (BM25) and vector scores, so exact product codes still match.'],
        { metrics: { 'Filter': 'tenant = 42', 'Mode': 'hybrid' } },
        { entities: { q: E('client', -6, 0, 'Query'), s: E('server', -1, 0, 'Search'), v: E('store', 5, -2.5, 'Vector index'), k: E('db', 5, 2.5, 'Keyword index') }, links: { a: L('q', 's'), b: L('s', 'v'), c: L('s', 'k') }, flows: [{ route: ['q', 's', ['v', 'k']], pick: 'rr', bounce: true, rate: 3 }] }),
      st('Recap', 'recap', 'Search by meaning', recap(['Embeddings map text to vectors; close vectors = similar meaning.', 'Cosine similarity scores closeness.', 'ANN indexes (HNSW) make search fast at a small recall cost.', 'Add metadata filters and hybrid keyword search for real apps.']), { callout: nextUp('Retrieval-Augmented Generation'), metrics: {} },
        { entities: { q: E('client', -6, 0, 'Query'), em: E('server', -1, 0, 'Embed'), db: E('store', 5, 0, 'Vector DB') }, links: { a: L('q', 'em'), b: L('em', 'db') }, flows: [{ route: ['q', 'em', 'db'], bounce: true, rate: 2 }] }),
    ],
  };

  // ======================= RAG =======================
  R['rag'] = {
    subtitle: 'Let a model answer from your own documents, with sources.',
    tags: [['Intermediate', 'violet'], ['~7 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'msg'],
    steps: [
      st('Problem', 'problem', 'The model doesn\'t know your data', ['An LLM only knows what it was trained on. Ask about your refund policy or last week\'s ticket and it will guess, and guesses sound confident.',
        'Retraining for every document change is slow and expensive. We need to hand it the right facts at question time.'],
        { metrics: { 'Grounded': 'no', 'Hallucination risk': 'high' }, bad: ['Hallucination risk'] },
        { entities: { users: users(), m: llm(3, 0, 'LLM', tags(T('"refund in 90 days"?', 'red'))) }, links: { a: L('users', 'm') }, flows: [{ route: ['users', 'm'], bounce: true, rate: 1.5 }] }),
      st('Ingest', 'technique', 'Chunk, embed, index', ['Offline, a pipeline splits documents into <span class="term">chunks</span> of a few hundred tokens, embeds each chunk and stores it in a vector database with its source.',
        'Re-run it when documents change, so the index stays fresh.'],
        { metrics: { 'Chunk size': '400 tokens', 'Overlap': '50 tokens' }, changes: ['+ Docs', '+ Ingest worker', '+ Vector DB'] },
        { entities: { d: E('store', -6.5, 0, 'Docs'), w: E('worker', -2, 0, 'Chunk + embed'), v: E('db', 3.5, 0, 'Vector DB', tags(T('chunks + source', 'violet'))) }, links: { a: L('d', 'w'), b: L('w', 'v') }, flows: [{ route: ['d', 'w', 'v'], kind: 'msg', rate: 3 }] }),
      st('Retrieve', 'technique', 'Find the relevant chunks', ['At question time, embed the user\'s question and fetch the top matching chunks (say the best 20) from the vector DB.',
        'Retrieval quality caps answer quality: if the right chunk isn\'t retrieved, the model can\'t use it.'],
        { metrics: { 'Top-k': '20', 'Search': '15 ms' } },
        { entities: { users: users(), api: E('server', -2, 0, 'RAG service'), v: E('db', 4, -2.5, 'Vector DB'), m: llm(4, 3, 'LLM', { state: 'dim' }) }, links: { a: L('users', 'api'), b: L('api', 'v'), c: L('api', 'm', { style: 'off' }) }, flows: [{ route: ['users', 'api', 'v'], bounce: true, rate: 2 }] }),
      st('Rerank', 'technique', 'Rerank, then keep the best', ['A <span class="term">reranker</span> model reads the question with each candidate chunk and scores relevance more precisely than vector distance.',
        'Keep the top 5. Fewer, better chunks means cheaper calls and less distraction for the model.'],
        { metrics: { 'Candidates': '20', 'Kept': '5' }, good: ['Kept'], changes: ['+ Reranker'] },
        { entities: { users: users(), api: E('server', -2, 0, 'RAG service'), v: E('db', 4, -3, 'Vector DB'), rr: E('server', 4, 0, 'Reranker', tags(T('20 → 5', 'green'))), m: llm(4, 3.5, 'LLM', { state: 'dim' }) }, links: { a: L('users', 'api'), b: L('api', 'v'), c: L('api', 'rr'), d: L('api', 'm', { style: 'off' }) }, flows: [{ route: ['api', ['v', 'rr']], pick: 'rr', bounce: true, rate: 3 }] }),
      st('Generate', 'technique', 'Answer with sources', ['The service builds a prompt: instructions, the 5 chunks, and the question. The model answers <b>only</b> from those chunks and cites them.',
        'If nothing relevant was found, it should say "I don\'t know" instead of guessing.'],
        { metrics: { 'Grounded': 'yes', 'Citations': '[1] [3]' }, good: ['Grounded'], callout: { kind: 'tip', text: 'Show citations in the UI. Users trust answers they can check.' } },
        { entities: { users: users(), api: E('server', -2, 0, 'RAG service'), v: E('db', 4, -3, 'Vector DB', { state: 'dim' }), rr: E('server', 4, 0, 'Reranker', { state: 'dim' }), m: llm(4, 3.5, 'LLM', tags(T('answer + cite', 'green'))) }, links: { a: L('users', 'api'), b: L('api', 'v', { style: 'off' }), c: L('api', 'rr', { style: 'off' }), d: L('api', 'm') }, flows: [{ route: ['users', 'api', 'm'], bounce: true, rate: 2 }] }),
      st('Recap', 'recap', 'Retrieval-augmented generation', recap(['Ingest: chunk, embed, index, and keep it fresh.', 'Retrieve top-k by vector (or hybrid) search.', 'Rerank to a few high-quality chunks.', 'Generate from those chunks only, with citations.']), { callout: nextUp('Serving LLMs at Scale'), metrics: {} },
        { entities: { users: users(), api: E('server', -2, 0, 'RAG service'), v: E('db', 4, -3, 'Vector DB'), rr: E('server', 4, 0, 'Reranker'), m: llm(4, 3.5) }, links: { a: L('users', 'api'), b: L('api', 'v'), c: L('api', 'rr'), d: L('api', 'm') }, flows: [{ route: ['users', 'api', ['v', 'rr', 'm']], pick: 'rr', bounce: true, rate: 3 }] }),
    ],
  };

  // ======================= SERVING =======================
  R['llm-serving'] = {
    subtitle: 'GPUs are scarce and slow to start. How to keep latency and cost in check.',
    tags: [['Advanced', 'red'], ['~7 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'err', 'hit'],
    steps: [
      st('One GPU', 'problem', 'One request at a time wastes the GPU', ['A GPU running one request uses a fraction of its compute: it spends most of the time moving model weights, not doing maths.',
        'Requests queue up behind each other and latency climbs.'],
        { metrics: { 'GPU use': '15%', 'p95 latency': '9 s' }, bad: ['GPU use', 'p95 latency'] },
        { entities: { users: users(), g: E('big', 3, 0, 'GPU server', tags(T('1 at a time', 'red'))) }, links: { a: L('users', 'g') }, flows: [{ route: ['users', 'g'], bounce: true, rate: 3, speed: 0.5 }] }),
      st('Batching', 'technique', 'Continuous batching', ['The server runs many requests in one pass. With <span class="term">continuous batching</span>, new requests join the batch as soon as others finish, every token step.',
        'Same GPU, many times the throughput. Servers like vLLM do this for you.'],
        { metrics: { 'GPU use': '80%', 'Throughput': '10×' }, good: ['GPU use', 'Throughput'] },
        { entities: { users: users(), q: E('queue', -1.5, 0, 'Batcher'), g: E('big', 4, 0, 'GPU server', tags(T('batch of 32', 'green'))) }, links: { a: L('users', 'q'), b: L('q', 'g') }, flows: [{ route: ['users', 'q', 'g'], bounce: true, rate: 8 }] }),
      st('Streaming', 'technique', 'Stream tokens to the user', ['Don\'t wait for the full answer. Send each token as it\'s generated (server-sent events), so the user sees text in a few hundred ms.',
        'Total time is unchanged, but <b>time to first token</b> is what feels fast.'],
        { metrics: { 'Time to first token': '0.3 s', 'Full answer': '6 s' }, good: ['Time to first token'] },
        { entities: { users: users(), api: E('server', -1, 0, 'API', tags(T('SSE stream', 'blue'))), g: E('big', 4.5, 0, 'GPU server') }, links: { a: L('users', 'api'), b: L('api', 'g') }, flows: [{ route: ['g', 'api', 'users'], kind: 'res', rate: 10, speed: 1.4, size: 3.5 }] }),
      st('Caching', 'technique', 'Cache prompts and answers', ['<span class="term">Prompt caching</span> reuses the work for a repeated prefix like a long system prompt, cutting cost and latency for every call that shares it.',
        'For identical questions, an exact-match <b>response cache</b> skips the model entirely.'],
        { metrics: { 'Cache hit': '40%', 'Cost': '−50%' }, good: ['Cost'] },
        { entities: { users: users(), api: E('server', -2.5, 0, 'API'), c: E('cache', 1, -3.5, 'Response cache'), g: E('big', 4.5, 0.5, 'GPU server', tags(T('prefix cached', 'green'))) }, links: { a: L('users', 'api'), b: L('api', 'c'), d: L('api', 'g') }, flows: [{ route: ['users', 'api', 'c', 'g'], bounce: true, rate: 3, hit: { at: 'c', p: 0.4 } }] }),
      st('Routing', 'technique', 'Route to the right model', ['Not every question needs the biggest model. A <span class="term">router</span> sends easy asks to a small, cheap, fast model and hard ones to the large model.',
        'Add rate limits per user and a fallback model or provider for when one is overloaded.'],
        { metrics: { 'Small model': '70% of traffic', 'Cost': '−60%' }, good: ['Cost'], callout: { kind: 'warn', text: 'Treat model APIs like any dependency: timeouts, retries with backoff, and a fallback.' } },
        { entities: { users: users(), r: E('lb', -1.5, 0, 'Router'), s: E('server', 4, -3, 'Small model', tags(T('fast', 'green'))), b: E('big', 4, 2.5, 'Large model', tags(T('smart', 'violet'))) }, links: { a: L('users', 'r'), b: L('r', 's'), c: L('r', 'b') }, flows: [{ route: ['users', 'r', ['s', 'b']], pick: 'weighted', weights: { s: 7, b: 3 }, bounce: true, rate: 5 }] }),
      st('Recap', 'recap', 'Serving LLMs at scale', recap(['Batch requests to keep GPUs busy.', 'Stream tokens; optimise time to first token.', 'Cache prompt prefixes and repeated answers.', 'Route by difficulty; rate-limit and keep a fallback.']), { callout: nextUp('AI Agents & Tools'), metrics: {} },
        { entities: { users: users(), r: E('lb', -2, 0, 'Router'), c: E('cache', 1.5, -3.5, 'Cache'), s: E('server', 4.5, -1, 'Small model'), b: E('big', 4.5, 3, 'Large model') }, links: { a: L('users', 'r'), b: L('r', 'c'), c: L('r', 's'), d: L('r', 'b') }, flows: [{ route: ['users', 'r', ['s', 'b']], pick: 'weighted', weights: { s: 7, b: 3 }, bounce: true, rate: 4 }] }),
    ],
  };

  // ======================= AGENTS =======================
  R['ai-agents'] = {
    subtitle: 'Give a model tools and a loop, and it can take actions, safely.',
    tags: [['Advanced', 'red'], ['~7 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'msg', 'err'],
    steps: [
      st('Tools', 'concept', 'A model that can call tools', ['You describe <span class="term">tools</span> to the model: name, purpose and input schema, e.g. <code>search_orders(customer_id)</code>.',
        'The model doesn\'t run them. It replies with "call this tool with these arguments", and <b>your code</b> runs it.'],
        { metrics: { 'Tools': '3' }, changes: ['+ Tool definitions'] },
        { entities: { app: E('server', -5, 0, 'Your app'), m: llm(1.5, 0, 'LLM', tags(T('call search_orders', 'blue'))), t: E('box', 6, -3, 'Tools', tags(T('search · refund · email', 'sand'))) }, links: { a: L('app', 'm'), b: L('app', 't', { style: 'dashed' }) }, flows: [{ route: ['app', 'm'], bounce: true, rate: 2 }] }),
      st('Loop', 'concept', 'The agent loop', ['1. Send the goal to the model. 2. It asks for a tool. 3. Your code runs it and sends back the result. 4. Repeat until the model gives a final answer.',
        'That loop is all an <span class="term">agent</span> is.'],
        { metrics: { 'Steps': '4', 'Model calls': '4' } },
        { entities: { app: E('server', -4, 0, 'Agent loop'), m: llm(3, -3, 'LLM'), db: E('db', 3, 3, 'Orders API') }, links: { a: L('app', 'm'), b: L('app', 'db') }, flows: [{ route: ['app', ['m', 'db']], pick: 'rr', bounce: true, rate: 2, kind: 'msg' }] }),
      st('Runaway', 'problem', 'Loops can run away', ['A confused agent can call the same tool forever, burn through tokens, or take an action you didn\'t want, like refunding the wrong order.'],
        { metrics: { 'Model calls': '120', 'Cost': '$4.80' }, bad: ['Model calls', 'Cost'] },
        { entities: { app: E('server', -4, 0, 'Agent loop', tags(T('step 120…', 'red'))), m: llm(3, -3, 'LLM'), db: E('db', 3, 3, 'Orders API') }, links: { a: L('app', 'm'), b: L('app', 'db') }, flows: [{ route: ['app', ['m', 'db']], pick: 'rr', bounce: true, rate: 7, kind: 'err' }] }),
      st('Guardrails', 'technique', 'Guardrails', ['Cap the steps and the budget. Give each tool the <b>least permission</b> it needs. Read-only tools run freely; risky ones (refunds, emails, deletes) need <b>human approval</b>.',
        'Log every step so you can replay what the agent did.'],
        { metrics: { 'Max steps': '15', 'Approval': 'refunds > $50' }, good: ['Max steps'], callout: { kind: 'warn', text: 'Treat tool results as untrusted input: a web page or email can contain instructions aimed at your agent.' } },
        { entities: { app: E('server', -4.5, 0, 'Agent loop', tags(T('limits', 'green'))), m: llm(1.5, -3.5, 'LLM'), ok: E('db', 6, -1, 'Read tools'), h: E('client', 1.5, 3.5, 'Human approval', tags(T('refund?', 'amber'))), rf: E('box', 6, 3.5, 'Refund API') }, links: { a: L('app', 'm'), b: L('app', 'ok'), c: L('app', 'h'), d: L('h', 'rf', { style: 'dashed' }) }, flows: [{ route: ['app', ['m', 'ok']], pick: 'rr', bounce: true, rate: 2, kind: 'msg' }, { route: ['app', 'h', 'rf'], rate: 0.5 }] }),
      st('Async', 'technique', 'Long tasks run in the background', ['Agent tasks can take minutes. Put them on a <b>queue</b>, run them on workers, and save progress so a crash can resume instead of restarting.',
        'The user gets a task ID and live progress updates.'],
        { metrics: { 'Task time': '3 min', 'Resumable': 'yes' }, good: ['Resumable'] },
        { entities: { users: users(), api: E('server', -3, 0, 'API'), q: E('queue', 1.5, 0, 'Tasks'), w: E('worker', 6, -2.5, 'Agent worker'), s: E('db', 6, 2.5, 'Task state') }, links: { a: L('users', 'api'), b: L('api', 'q'), c: L('q', 'w'), d: L('w', 's') }, flows: [{ route: ['users', 'api', 'q', 'w', 's'], kind: 'msg', rate: 1.5 }] }),
      st('Recap', 'recap', 'Agents, safely', recap(['Tools are described to the model; your code runs them.', 'An agent is a loop: model → tool → result → model.', 'Cap steps and budget; least-privilege tools; approval for risky actions.', 'Run long tasks on queues with saved state.']), { callout: nextUp('Evaluating AI Systems'), metrics: {} },
        { entities: { app: E('server', -4, 0, 'Agent loop'), m: llm(3, -3, 'LLM'), db: E('db', 3, 3, 'Tools') }, links: { a: L('app', 'm'), b: L('app', 'db') }, flows: [{ route: ['app', ['m', 'db']], pick: 'rr', bounce: true, rate: 2, kind: 'msg' }] }),
    ],
  };

  // ======================= EVALS =======================
  R['ai-evals'] = {
    subtitle: 'You can\'t unit-test a paragraph. How to know a change made things better.',
    tags: [['Intermediate', 'violet'], ['~6 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'err'],
    steps: [
      st('Problem', 'problem', 'Vibes don\'t scale', ['You tweak a prompt, try three questions, and it looks better. But did it break twenty others?',
        'Model output varies, so you need many examples and a score, not a gut feeling.'],
        { metrics: { 'Test cases': '3', 'Confidence': 'low' }, bad: ['Confidence'] },
        { entities: { dev: E('client', -5, 0, 'You'), m: llm(3, 0, 'LLM', tags(T('looks fine?', 'amber'))) }, links: { a: L('dev', 'm') }, flows: [{ route: ['dev', 'm'], bounce: true, rate: 1 }] }),
      st('Golden set', 'technique', 'Build a golden set', ['Collect a few hundred real inputs with what a good answer looks like. Include the tricky ones: edge cases, past bugs, questions it should refuse.',
        'This is your test suite. Grow it every time you find a failure.'],
        { metrics: { 'Test cases': '300', 'From prod': '70%' }, good: ['Test cases'], changes: ['+ Golden set'] },
        { entities: { g: E('db', -6, 0, 'Golden set'), r: E('worker', -1, 0, 'Eval runner'), m: llm(4.5, 0) }, links: { a: L('g', 'r'), b: L('r', 'm') }, flows: [{ route: ['g', 'r', 'm'], bounce: true, rate: 6 }] }),
      st('Grading', 'technique', 'Grade automatically', ['Use code where you can: exact match, valid JSON, contains the right ID. For open answers, use <span class="term">LLM-as-judge</span>: another model scores each answer against a rubric.',
        'Spot-check the judge against human grades so you trust it.'],
        { metrics: { 'Pass rate': '87%', 'Judge agrees w/ humans': '92%' } },
        { entities: { r: E('worker', -5, 0, 'Eval runner'), m: llm(0, -3, 'LLM'), j: E('server', 0, 3, 'Judge model', tags(T('rubric', 'violet'))), s: E('store', 5.5, 0, 'Scores') }, links: { a: L('r', 'm'), b: L('r', 'j'), c: L('j', 's') }, flows: [{ route: ['r', 'm'], bounce: true, rate: 3 }, { route: ['r', 'j', 's'], rate: 3, drop: { at: 'j', p: 0.13 } }] }),
      st('CI gate', 'technique', 'Evals in CI', ['Run the evals on every prompt, model or retrieval change, just like tests. Block the deploy if the score drops.',
        'Track cost and latency too: a better answer that\'s 3× slower might not be better.'],
        { metrics: { 'Before': '87%', 'After': '91%', 'Latency': '+5%' }, good: ['After'] },
        { entities: { pr: E('client', -6.5, 0, 'Prompt change'), ci: E('server', -1.5, 0, 'CI evals', tags(T('91% ≥ 87% ✓', 'green'))), d: E('cdn', 4.5, 0, 'Deploy') }, links: { a: L('pr', 'ci'), b: L('ci', 'd') }, flows: [{ route: ['pr', 'ci', 'd'], rate: 1.5 }] }),
      st('Production', 'technique', 'Watch production too', ['Offline evals miss real-world surprises. Log inputs and outputs, collect thumbs up/down, and sample live traffic for the judge to score.',
        'Feed new failures back into the golden set.'],
        { metrics: { 'Thumbs up': '84%', 'Sampled': '2%' }, callout: { kind: 'tip', text: 'The best eval sets are built from your own production failures.' } },
        { entities: { users: users(), app: E('server', -2, 0, 'AI app'), log: E('store', 3, -3, 'Logs'), j: E('server', 3, 3, 'Judge'), g: E('db', 7, 0, 'Golden set') }, links: { a: L('users', 'app'), b: L('app', 'log'), c: L('log', 'j'), d: L('j', 'g', { style: 'dashed' }) }, flows: [{ route: ['users', 'app'], bounce: true, rate: 3 }, { route: ['app', 'log', 'j', 'g'], kind: 'msg', rate: 1 }] }),
      st('Recap', 'recap', 'Evaluating AI systems', recap(['Build a golden set from real and tricky inputs.', 'Grade with code where possible, LLM-as-judge otherwise.', 'Gate deploys on eval scores, cost and latency.', 'Monitor production and feed failures back.']), { callout: nextUp('Design a ChatGPT-style Assistant'), metrics: {} },
        { entities: { g: E('db', -6, 0, 'Golden set'), r: E('worker', -1.5, 0, 'Eval runner'), m: llm(3.5, -2.5), s: E('store', 3.5, 3, 'Scores') }, links: { a: L('g', 'r'), b: L('r', 'm'), c: L('r', 's') }, flows: [{ route: ['g', 'r', ['m', 's']], pick: 'rr', rate: 4 }] }),
    ],
  };

  // ======================= CASE STUDY: CHAT ASSISTANT =======================
  R['design-ai-chat'] = {
    subtitle: 'A ChatGPT-style assistant for millions of users: streaming, history, limits and cost.',
    tags: [['Case study', 'red'], ['~8 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'msg', 'err', 'hit'],
    steps: [
      st('Requirements', 'concept', 'What are we building?', ['Users chat with an assistant in the browser and on phones. Answers stream in, chats are saved, and users can come back to old conversations.',
        '<b>Scale:</b> 5M daily users × 10 messages = 50M messages/day ≈ 600/s on average, ~1,800/s at peak.'],
        { metrics: { 'Messages/day': '50M', 'Peak': '1,800/s', 'TTFT target': '< 1 s' }, changes: ['+ Users', '+ Chat API'] },
        { entities: { users: users(), api: E('server', -1, 0, 'Chat API'), m: llm(5, 0) }, links: { a: L('users', 'api'), b: L('api', 'm') }, flows: [{ route: ['users', 'api', 'm'], bounce: true, rate: 3 }] }),
      st('Estimates', 'technique', 'Token math first', ['Each call sends the system prompt + recent history (~4,000 tokens) and gets ~500 tokens back.',
        '50M × 4,000 = <b>200B input tokens/day</b>, 50M × 500 = <b>25B output tokens/day</b>. At example rates of $4 / $20 per million that is ~$800k + $500k = <b>$1.3M per day</b>, so cost is the main design driver.'],
        { metrics: { 'Input/day': '200B tok', 'Output/day': '25B tok', 'Cost/day': '≈ $1.3M' }, bad: ['Cost/day'], callout: { kind: 'warn', text: 'At this scale every 1,000 tokens trimmed from the prompt saves about $200k a day.' } },
        { entities: { users: users(), api: E('server', -1, 0, 'Chat API'), m: llm(5, 0, 'LLM', tags(T('$$$', 'red'))) }, links: { a: L('users', 'api'), b: L('api', 'm') }, flows: [{ route: ['users', 'api', 'm'], bounce: true, rate: 6 }] }),
      st('Streaming', 'technique', 'Stream every answer', ['The browser keeps an <b>SSE</b> connection to a gateway. The chat service streams tokens from the model straight through, so text appears in a few hundred ms.',
        'Gateways hold many long-lived connections, so scale them separately from the chat logic.'],
        { metrics: { 'TTFT': '0.4 s', 'Open streams': '~20k' }, good: ['TTFT'], changes: ['+ Stream gateway'] },
        { entities: { users: users(), gw: E('lb', -2.5, 0, 'SSE gateway'), api: E('server', 1.5, 0, 'Chat service'), m: llm(6, 0) }, links: { a: L('users', 'gw'), b: L('gw', 'api'), c: L('api', 'm') }, flows: [{ route: ['m', 'api', 'gw', 'users'], kind: 'res', rate: 10, speed: 1.4, size: 3.5 }] }),
      st('History', 'technique', 'Store and trim conversations', ['Messages go to a wide-column store keyed by conversation. For each new message the service loads only recent turns plus a running <b>summary</b> of older ones.',
        'That keeps prompts small no matter how long a chat gets.'],
        { metrics: { 'History sent': '≤ 4k tok', 'Store': 'Cassandra' }, changes: ['+ Conversation DB', '+ Summariser worker'] },
        { entities: { users: users(), api: E('server', -1.5, 0, 'Chat service'), db: E('db', 3.5, -3.5, 'Conversations'), w: E('worker', 3.5, 3.5, 'Summariser'), m: llm(7.5, 0) }, links: { a: L('users', 'api'), b: L('api', 'db'), c: L('api', 'm'), d: L('w', 'db', { style: 'dashed' }) }, flows: [{ route: ['users', 'api', ['db', 'm']], pick: 'rr', bounce: true, rate: 4 }, { route: ['db', 'w'], kind: 'msg', rate: 0.6 }] }),
      st('Limits', 'technique', 'Rate limits and routing', ['Per-user token budgets stop abuse. A <b>router</b> sends simple messages ("thanks!", short questions) to a small model and hard ones to the large model.',
        'Free users get the small model by default; paid users can pick.'],
        { metrics: { 'Small model share': '60%', 'Cost/day': '≈ $600k' }, good: ['Cost/day'] },
        { entities: { users: users(), rl: E('cache', -3, 0, 'Rate limiter', tags(T('tokens/user', 'amber'))), r: E('lb', 1, 0, 'Router'), s: E('server', 5.5, -3, 'Small model'), b: E('big', 5.5, 2.5, 'Large model') }, links: { a: L('users', 'rl'), b: L('rl', 'r'), c: L('r', 's'), d: L('r', 'b') }, flows: [{ route: ['users', 'rl', 'r', ['s', 'b']], pick: 'weighted', weights: { s: 6, b: 4 }, bounce: true, rate: 5, drop: { at: 'rl', p: 0.03 } }] }),
      st('Reliability', 'technique', 'Survive provider trouble', ['Set timeouts and retry 429/5xx with backoff. If the primary model is overloaded, fall back to another model or region and tell the user if quality may differ.',
        'Moderation runs on input and output; flagged content is blocked and logged.'],
        { metrics: { 'Fallback': 'auto', 'Availability': '99.9%' }, good: ['Availability'] },
        { entities: { api: E('server', -4, 0, 'Chat service'), mod: E('box', -4, -4, 'Moderation'), p: llm(2.5, -2.5, 'Primary LLM', { state: 'down' }), f: E('big', 2.5, 3, 'Fallback LLM', tags(T('serving', 'green'))) }, links: { a: L('api', 'p'), b: L('api', 'f'), c: L('api', 'mod', { style: 'dashed' }) }, flows: [{ route: ['api', ['p', 'f']], bounce: true, rate: 4 }] }),
      st('Recap', 'recap', 'Chat assistant at scale', recap(['Do the token math first: cost drives the design.', 'Stream through dedicated SSE gateways.', 'Store full history, send only recent turns + a summary.', 'Rate-limit per user and route by difficulty.', 'Timeouts, retries, fallback model and moderation.']), { callout: nextUp('Design an AI Document Search'), metrics: {} },
        { entities: { users: users(), gw: E('lb', -3, 0, 'Gateway'), api: E('server', 0.5, 0, 'Chat service'), db: E('db', 4, -3.5, 'Conversations'), r: E('lb', 4, 2.5, 'Router'), m: llm(8, 2.5) }, links: { a: L('users', 'gw'), b: L('gw', 'api'), c: L('api', 'db'), d: L('api', 'r'), e: L('r', 'm') }, flows: [{ route: ['users', 'gw', 'api', 'r', 'm'], bounce: true, rate: 3 }, { route: ['api', 'db'], kind: 'msg', rate: 1 }] }),
    ],
  };

  // ======================= CASE STUDY: DOCUMENT SEARCH =======================
  R['design-rag-search'] = {
    subtitle: 'Ask questions over 10M company documents, with permissions and citations.',
    tags: [['Case study', 'red'], ['~8 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'msg', 'err'],
    steps: [
      st('Requirements', 'concept', 'AI search for a company', ['Employees ask questions in plain language and get answers from wikis, tickets, PDFs and chat, with links to sources.',
        '<b>Hard rule:</b> nobody may see an answer built from a document they can\'t open.'],
        { metrics: { 'Documents': '10M', 'Questions/day': '200k', 'Freshness': '< 10 min' } },
        { entities: { users: users(), api: E('server', -1, 0, 'Search API'), d: E('store', 5, 0, 'Docs everywhere', tags(T('wiki · tickets · PDFs', 'sand'))) }, links: { a: L('users', 'api'), b: L('api', 'd', { style: 'dashed' }) }, flows: [{ route: ['users', 'api'], bounce: true, rate: 2 }] }),
      st('Ingest', 'technique', 'Connectors feed a pipeline', ['Connectors pull new and changed documents from each source (webhooks where possible, polling otherwise) and drop jobs on a <b>queue</b>.',
        'Workers parse, chunk and embed them, saving each chunk with its source and <b>access list</b>.'],
        { metrics: { 'Chunks': '~400M', 'Update lag': '5 min' }, changes: ['+ Connectors', '+ Queue', '+ Embed workers'] },
        { entities: { src: E('store', -7, 0, 'Sources'), c: E('worker', -3.5, 0, 'Connectors'), q: E('queue', 0.5, 0, 'Jobs'), w: E('worker', 4.5, 0, 'Chunk + embed'), v: E('db', 8, 0, 'Vector index') }, links: { a: L('src', 'c'), b: L('c', 'q'), c: L('q', 'w'), d: L('w', 'v') }, flows: [{ route: ['src', 'c', 'q'], sink: true, kind: 'msg', rate: 3 }, { route: ['q', 'w', 'v'], pull: true, kind: 'msg', rate: 3.4 }] }),
      st('Permissions', 'technique', 'Filter by access before ranking', ['Each chunk stores the groups allowed to read it. Every search adds a filter with the user\'s groups, so forbidden chunks are never retrieved and never reach the model.',
        'When a document\'s permissions change, the pipeline updates its chunks too.'],
        { metrics: { 'ACL filter': 'every query', 'Leaks': '0' }, good: ['Leaks'], callout: { kind: 'warn', text: 'Never rely on the prompt to hide data ("don\'t mention HR files"). Filter in the query.' } },
        { entities: { users: users(), api: E('server', -2, 0, 'Search API'), id: E('cache', -2, -4, 'Groups', tags(T('eng, sales', 'blue'))), v: E('db', 4, 0, 'Vector index', tags(T('filter: groups', 'green'))) }, links: { a: L('users', 'api'), b: L('api', 'id', { style: 'dashed' }), c: L('api', 'v') }, flows: [{ route: ['users', 'api', 'v'], bounce: true, rate: 3 }] }),
      st('Hybrid', 'technique', 'Hybrid search + rerank', ['Run keyword (BM25) and vector search together, merge the results, then a reranker picks the best 8 chunks.',
        'Keyword search catches exact things like ticket IDs; vectors catch meaning.'],
        { metrics: { 'Candidates': '100', 'Kept': '8', 'Search': '120 ms' } },
        { entities: { api: E('server', -5, 0, 'Search API'), k: E('db', 0, -3.5, 'Keyword index'), v: E('db', 0, 3.5, 'Vector index'), rr: E('server', 5, 0, 'Reranker', tags(T('100 → 8', 'green'))) }, links: { a: L('api', 'k'), b: L('api', 'v'), c: L('api', 'rr') }, flows: [{ route: ['api', ['k', 'v', 'rr']], pick: 'rr', bounce: true, rate: 4 }] }),
      st('Answer', 'technique', 'Answer with citations', ['The model gets the question and 8 chunks, answers only from them and cites each claim. The UI links every citation to the source document.',
        'If confidence is low, show the top documents instead of an answer.'],
        { metrics: { 'Grounded': 'yes', 'p95': '3 s (streamed)' }, good: ['Grounded'] },
        { entities: { users: users(), api: E('server', -2, 0, 'Search API'), rr: E('server', 3, -3, 'Reranker', { state: 'dim' }), m: llm(3.5, 2.5, 'LLM', tags(T('answer + [1][2]', 'green'))) }, links: { a: L('users', 'api'), b: L('api', 'rr', { style: 'off' }), c: L('api', 'm') }, flows: [{ route: ['users', 'api', 'm'], bounce: true, rate: 3 }] }),
      st('Recap', 'recap', 'AI document search', recap(['Connectors + queue + workers keep the index fresh.', 'Store access lists on every chunk; filter on every query.', 'Hybrid search and a reranker for quality.', 'Answer only from retrieved chunks, with citations.']), { callout: nextUp('Design an AI Code Reviewer'), metrics: {} },
        { entities: { src: E('store', -7, -3, 'Sources'), q: E('queue', -3, -3, 'Ingest'), v: E('db', 1.5, -3, 'Indexes'), users: users(-7, 3), api: E('server', -2, 3, 'Search API'), m: llm(5, 3) }, links: { a: L('src', 'q'), b: L('q', 'v'), c: L('users', 'api'), d: L('api', 'v'), e: L('api', 'm') }, flows: [{ route: ['src', 'q', 'v'], kind: 'msg', rate: 1.5 }, { route: ['users', 'api', ['v', 'm']], pick: 'rr', bounce: true, rate: 3 }] }),
    ],
  };

  // ======================= CASE STUDY: CODE REVIEWER =======================
  R['design-ai-reviewer'] = {
    subtitle: 'An AI that reviews every pull request: webhooks, queues, agents and feedback loops.',
    tags: [['Case study', 'red'], ['~7 min', 'sand'], ['AI', 'violet']], legend: ['req', 'res', 'msg', 'err'],
    steps: [
      st('Requirements', 'concept', 'Review every pull request', ['When a pull request opens or changes, post review comments on likely bugs within a few minutes.',
        '<b>Scale:</b> 5,000 repos, 40k PRs/day, diffs from 10 lines to 10,000.'],
        { metrics: { 'PRs/day': '40k', 'Target': '< 5 min' } },
        { entities: { gh: E('client', -6, 0, 'Git host'), api: E('server', 0, 0, 'Reviewer'), m: llm(5.5, 0) }, links: { a: L('gh', 'api'), b: L('api', 'm') }, flows: [{ route: ['gh', 'api', 'm'], bounce: true, rate: 2 }] }),
      st('Webhooks', 'technique', 'Webhook → queue', ['The git host sends a webhook. A small receiver verifies the signature, acknowledges in milliseconds and puts a job on a queue.',
        'Reviews take minutes, so they must never run inside the webhook request.'],
        { metrics: { 'Ack time': '50 ms', 'Retries': 'idempotent by PR + commit' }, changes: ['+ Webhook receiver', '+ Queue'] },
        { entities: { gh: E('client', -7, 0, 'Git host'), rx: E('server', -3, 0, 'Webhook rx'), q: E('queue', 1.5, 0, 'Review jobs'), w: E('worker', 6, 0, 'Review worker') }, links: { a: L('gh', 'rx'), b: L('rx', 'q'), c: L('q', 'w') }, flows: [{ route: ['gh', 'rx', 'q'], sink: true, kind: 'msg', rate: 3 }, { route: ['q', 'w'], pull: true, kind: 'msg', rate: 2.6 }] }),
      st('Context', 'technique', 'Give the model the right context', ['The worker fetches the diff plus related code: changed functions, their callers and tests. Huge diffs are split per file and reviewed in parallel.',
        'An <b>agent loop</b> with read-only tools (read file, search code) lets the model look things up when the diff isn\'t enough.'],
        { metrics: { 'Context': '≤ 60k tok', 'Tools': 'read-only' } },
        { entities: { w: E('worker', -5, 0, 'Review worker'), repo: E('store', 0, -3.5, 'Code mirror'), m: llm(0, 3, 'LLM agent'), cache: E('cache', 5, -3.5, 'Diff cache') }, links: { a: L('w', 'repo'), b: L('w', 'm'), c: L('w', 'cache', { style: 'dashed' }) }, flows: [{ route: ['w', ['repo', 'm']], pick: 'rr', bounce: true, rate: 3, kind: 'msg' }] }),
      st('Noise', 'problem', 'Too many comments get ignored', ['A reviewer that posts 30 nitpicks trains people to ignore it. Each finding is scored for confidence and severity; only the top few are posted.'],
        { metrics: { 'Raw findings': '30', 'Posted': '3' }, good: ['Posted'] },
        { entities: { m: llm(-4, 0, 'LLM agent'), f: E('server', 1, 0, 'Filter', tags(T('confidence ≥ 0.8', 'green'))), gh: E('client', 6, 0, 'PR comments') }, links: { a: L('m', 'f'), b: L('f', 'gh') }, flows: [{ route: ['m', 'f', 'gh'], rate: 6, drop: { at: 'f', p: 0.85 } }] }),
      st('Feedback', 'technique', 'Learn from reactions', ['Track which comments get resolved, replied to or dismissed. Dismissed findings become new eval cases; accepted ones become positive examples.',
        'Re-run the eval set before every prompt or model change.'],
        { metrics: { 'Accepted': '62%', 'Eval cases': '+40/week' } },
        { entities: { gh: E('client', -6, 0, 'PR reactions'), log: E('db', -1, 0, 'Feedback log'), ev: E('worker', 4, -3, 'Eval runner'), g: E('db', 4, 3, 'Golden set') }, links: { a: L('gh', 'log'), b: L('log', 'g'), c: L('g', 'ev') }, flows: [{ route: ['gh', 'log', 'g', 'ev'], kind: 'msg', rate: 1.5 }] }),
      st('Recap', 'recap', 'AI code reviewer', recap(['Webhook → queue → workers; never review inside the request.', 'Diff + related code, with read-only tools for lookups.', 'Filter to a few high-confidence comments.', 'Turn reactions into eval cases.']), { callout: { kind: 'next', text: 'You\'ve finished the course! Try the <b>AI Learning</b> final exam or the <b>Design Lab</b>.' }, metrics: {} },
        { entities: { gh: E('client', -7, 0, 'Git host'), q: E('queue', -2.5, 0, 'Jobs'), w: E('worker', 2, 0, 'Worker'), m: llm(6, -3), f: E('server', 6, 3, 'Filter') }, links: { a: L('gh', 'q'), b: L('q', 'w'), c: L('w', 'm'), d: L('w', 'f'), e: L('f', 'gh', { style: 'dashed' }) }, flows: [{ route: ['gh', 'q', 'w', ['m', 'f']], pick: 'rr', kind: 'msg', rate: 2 }] }),
    ],
  };

  window.EXTRA_LESSONS = Object.assign(window.EXTRA_LESSONS || {}, R);
})();
