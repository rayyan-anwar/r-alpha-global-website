export type VenturePage = {
  title: string;
  eyebrow: string;
  intro: string;
  sections: { heading: string; body: string; points?: string[] }[];
};

export type VentureContent = {
  name: string;
  type: string;
  status: string;
  summary: string;
  pages: Record<"overview" | "capabilities" | "roadmap", VenturePage>;
};

const page = (title: string, eyebrow: string, intro: string, sections: VenturePage["sections"]): VenturePage => ({ title, eyebrow, intro, sections });

export const ventureContent: Record<string, VentureContent> = {
  aivora: {
    name: "AIVora", type: "AI Workspace & Ecosystem", status: "In Development",
    summary: "A unified AI workspace designed to make multiple models, tools and workflows easier to discover and use.",
    pages: {
      overview: page("One workspace for many ways to think.", "01 · VISION & OVERVIEW", "AIVora is R-Alpha's AI workspace initiative. Its purpose is to bring model discovery, AI conversations and useful creative or productivity workflows into one coherent experience, rather than making people jump between disconnected services.", [
        { heading: "The problem we are exploring", body: "AI tools are growing quickly, but access, pricing, capabilities and usage limits differ from provider to provider. People often need several accounts and separate interfaces to compare answers or complete a multi-step task. AIVora explores a simpler front door while keeping the underlying providers and their limitations visible." },
        { heading: "Who it is intended to serve", body: "The intended audience includes students, researchers, developers, creators, professionals and small teams. The product direction is to support both first-time users who need a straightforward interface and experienced users who want to choose a model or bring their own provider key." },
        { heading: "Product principles", body: "AIVora is being shaped around clear model information, useful free access, transparent limits, user control and a consistent workspace. Provider availability, licence terms and costs must be checked before a model is presented as verified or enabled.", points: ["One account and a consistent workspace experience", "Visible model/provider identity and usage limits", "Free-first access with clearly explained plan boundaries", "Bring-your-own-key support where technically and legally appropriate"] },
        { heading: "Current status", body: "AIVora is in development. The broader catalogue and advanced studios are product goals, not a claim that every listed model, integration or workflow is already live." }
      ]),
      capabilities: page("The workspace and tools we plan to build.", "02 · PRODUCTS & CAPABILITIES", "AIVora is planned as a modular workspace. The initial release should concentrate on a dependable chat experience and a small, verified set of models before expanding into specialist studios.", [
        { heading: "AI Chat and model discovery", body: "The core experience is a multi-model chat workspace with conversation history, projects and model selection. Model cards should explain provider, capabilities, licence status, cost category and known limits. Users should be able to compare suitable models without implying that their outputs are interchangeable.", points: ["Multi-model chat and conversation history", "Projects and reusable context", "Model catalogue with verification metadata", "Free, paid and BYOK access paths as they become available"] },
        { heading: "Creative and productivity studios", body: "The longer-term catalogue may include image, video, audio, code, research and document workflows. These should be added as separate, clearly labelled tools only when an underlying provider is available, its terms are understood and the user experience has been tested.", points: ["Image, video and audio generation workflows", "Code assistance and research support", "Document understanding and summarisation", "AI agents for repeatable, user-approved tasks"] },
        { heading: "Account, credits and controls", body: "AIVora's planned account layer includes usage visibility, daily or session limits, plan entitlements and an administrative configuration surface. Any credit or subscription system must clearly disclose what consumes usage and must not hide provider-side restrictions." },
        { heading: "Privacy and trust", body: "The product should explain which provider receives a request, what data may be processed and which controls are available. Sensitive workflows should not be marketed as private or secure beyond what the actual architecture and provider agreements support." }
      ]),
      roadmap: page("Build carefully. Verify every step.", "03 · ROADMAP & COLLABORATION", "AIVora's roadmap is staged so the product can become useful before its catalogue becomes large. Progress will be communicated against working releases and verified integrations.", [
        { heading: "Stage 1 · Reliable foundation", body: "Establish the responsive web/PWA shell, authentication, chat history, project organisation, provider routing and basic administration. Begin with a small set of models that can be tested end to end." },
        { heading: "Stage 2 · Transparent model catalogue", body: "Add model metadata, provider verification, capability descriptions, cost and limit notes, and a process for checking catalogue changes. Introduce BYOK only after key handling and account isolation have been reviewed.", points: ["Provider and model verification workflow", "Usage and rate-limit reporting", "Admin controls for access and catalogue status", "Regression tests for chat, history and provider failures"] },
        { heading: "Stage 3 · Specialist workflows", body: "Expand into document, code, research and media workflows based on demand, provider availability and measurable reliability. Agents should require clear user approval before external actions." },
        { heading: "How to collaborate", body: "Potential collaborators include AI researchers, software engineers, model providers, educators and early testers. Partnership discussions are exploratory until a written agreement is made. No investment, employment or provider relationship is implied by this page." }
      ])
    }
  },
  fortis: {
    name: "FORTIS", type: "Programming Language & Developer Ecosystem", status: "Planning",
    summary: "An early programming-language initiative exploring language design, execution tooling and a coherent developer experience.",
    pages: {
      overview: page("A language built from first principles.", "01 · VISION & OVERVIEW", "FORTIS is R-Alpha's programming-language initiative. It explores whether a clear, carefully specified language and toolchain can make selected software-development tasks easier to understand, build and maintain.", [
        { heading: "Why explore a new language", body: "Programming languages make trade-offs between readability, performance, safety, ecosystem maturity and ease of learning. FORTIS begins as a research and design effort to identify a focused set of problems worth solving rather than claiming that a new language is automatically better than established tools." },
        { heading: "Design direction", body: "The direction is to value explicit behaviour, predictable execution, useful diagnostics and approachable documentation. Syntax, type rules, memory behaviour and interoperability must be specified and tested before stability or performance claims are made." },
        { heading: "Intended audience", body: "Potential users include learners, independent developers, researchers and teams interested in experimenting with language tooling. The initial audience and supported use cases will be narrowed through prototypes and feedback.", points: ["Readable and consistent syntax", "A documented language specification", "Useful errors and development tooling", "Interoperability with established systems where practical"] },
        { heading: "Current status", body: "FORTIS is at an early planning and exploration stage. Any syntax shown in concept material is illustrative unless a versioned specification and runnable implementation are published." }
      ]),
      capabilities: page("The language, toolchain and developer experience.", "02 · PRODUCTS & CAPABILITIES", "A programming language is more than syntax. FORTIS is being considered as a complete developer experience, with each component dependent on a clear specification and a working implementation.", [
        { heading: "Language specification", body: "The specification would define tokens, expressions, variables, functions, modules, types, errors and execution semantics. It should include examples and edge cases so independent implementations can behave consistently.", points: ["Lexical and grammatical rules", "Type system and value semantics", "Functions, modules and error handling", "Versioning and compatibility policy"] },
        { heading: "Compiler or interpreter", body: "The implementation path will be selected after feasibility testing. An interpreter may support early experimentation; a compiler or bytecode route may be considered later if there is a demonstrated need. Performance will be measured rather than assumed." },
        { heading: "Developer tools", body: "A useful toolchain may include a command-line interface, formatter, diagnostics, package or module workflow, test runner and editor support. These are planned capabilities, not current release guarantees." },
        { heading: "AI-assisted development research", body: "FORTIS may investigate AI-assisted code explanation, documentation and development workflows. Such features should remain optional, explain their limitations and never replace reproducible compiler or test results." }
      ]),
      roadmap: page("From language research to a testable release.", "03 · ROADMAP & COLLABORATION", "The roadmap prioritises specification and small executable experiments. A public alpha should follow only when the project can provide reproducible setup instructions and a clear list of supported features.", [
        { heading: "Stage 1 · Research and specification", body: "Compare language design choices, define target use cases, document syntax and semantics, and create conformance examples. Identify which features are essential for a first prototype." },
        { heading: "Stage 2 · Minimal prototype", body: "Build a small execution path for a deliberately limited subset of the language. Test parsing, evaluation or compilation, diagnostics and predictable failure behaviour.", points: ["Runnable hello-world and basic examples", "Automated specification tests", "Clear unsupported-feature messages", "Reproducible build and installation steps"] },
        { heading: "Stage 3 · Tooling and alpha feedback", body: "Add only the tools needed by early users, publish versioned documentation and invite feedback on usability and correctness. Expand the language only when the core behaviour is stable." },
        { heading: "How to collaborate", body: "Language-design reviewers, compiler engineers, educators and open-source contributors may be useful partners. Contributions and any licensing or ownership terms will be defined before work is accepted." }
      ])
    }
  },
  cace: {
    name: "CACE", type: "CUDA AI Computing Engine", status: "In Development",
    summary: "A local-first computing project exploring device analysis, benchmarking and accelerated AI/ML workloads.",
    pages: {
      overview: page("Understand the machine before the workload.", "01 · VISION & OVERVIEW", "CACE explores practical computer capability analysis and AI/ML workload readiness, with an initial focus on Windows environments. The guiding idea is to give users clearer evidence about their device before they attempt demanding local workloads.", [
        { heading: "The problem", body: "Hardware specifications alone do not tell a user whether a particular workload will run well. Memory availability, CPU capability, GPU support, drivers, runtime versions and software compatibility all matter. CACE aims to organise these signals into understandable checks." },
        { heading: "Local-first direction", body: "The long-term direction is to keep device inspection and supported workload execution on the user's machine wherever feasible. Reports should make clear which measurements are observed, estimated or unavailable, and should avoid sending private files or workload data to a remote service without explicit consent." },
        { heading: "Who it may help", body: "Students, developers, researchers and people evaluating local AI tools may use CACE to understand their hardware and compare benchmark results. It is not intended to promise that every model can run on every device.", points: ["Device capability awareness", "Repeatable benchmark runs", "Compatibility guidance", "Understandable reports and limitations"] },
        { heading: "Current status", body: "The project has browser-based device analysis and CPU benchmark work. Browser APIs cannot fully inspect native drivers or verify CUDA installation. Native hardware inspection and local AI/ML execution remain development goals." }
      ]),
      capabilities: page("Analysis, benchmarks and workload readiness.", "02 · PRODUCTS & CAPABILITIES", "CACE is planned as a set of connected tools that separate browser-visible signals from deeper native inspection. This distinction is essential for accurate results.", [
        { heading: "Browser-based analysis", body: "The web interface can report selected information exposed by the browser, such as logical processor count, approximate memory hints and available WebGPU signals. Browser-reported values are not a complete inventory of the operating system or physical hardware." },
        { heading: "Native system inspection", body: "A future desktop component may inspect operating-system version, CPU details, memory, GPU devices and installed driver information with appropriate permissions. The application should disclose exactly what it reads and store reports locally by default.", points: ["CPU and memory inventory", "GPU and driver information where accessible", "Operating-system and runtime checks", "Exportable local diagnostic reports"] },
        { heading: "Benchmarking", body: "Benchmarks should identify the workload, duration, test conditions and device state. Results should be repeatable and presented as measurements, not universal rankings. Thermal limits, background processes and power settings can change results." },
        { heading: "CUDA and AI/ML readiness", body: "CUDA compatibility checks require supported NVIDIA hardware, drivers and runtime components. CACE must not claim CUDA support on devices without the required hardware and software. CPU-based analysis and other supported compute paths should remain clearly distinguished." }
      ]),
      roadmap: page("A measured path to native computing.", "03 · ROADMAP & COLLABORATION", "CACE will progress from reliable diagnostics to native inspection and carefully scoped workload testing. Hardware-dependent capabilities will be validated on real devices before being marked complete.", [
        { heading: "Stage 1 · Browser analysis", body: "Stabilise the current browser analysis flow, explain the limits of WebGPU and browser memory signals, and add tests for unsupported or unavailable APIs." },
        { heading: "Stage 2 · Native diagnostics", body: "Design a Windows desktop-side inspection module for CPU, memory, GPU, drivers and runtime information. Review permissions, local data handling and safe error reporting.", points: ["Hardware inventory and compatibility report", "Clear distinction between detected and inferred data", "Local report export", "Device matrix for regression testing"] },
        { heading: "Stage 3 · Benchmark and compute validation", body: "Validate benchmark repeatability and supported AI/ML execution paths on available hardware. CUDA checks will be limited to compatible NVIDIA systems; systems without NVIDIA GPUs will receive accurate alternative capability information, not false CUDA status." },
        { heading: "How to collaborate", body: "Hardware testers, systems developers, AI/ML practitioners and benchmark reviewers can help validate results across different machines. No benchmark score or compatibility claim should be published without recorded test conditions." }
      ])
    }
  },
  botforge: {
    name: "BotForge", type: "AI Bot Development Platform", status: "Planning",
    summary: "A platform concept for creating, configuring and managing task-focused bots through a guided workflow.",
    pages: {
      overview: page("Build bots around useful work.", "01 · VISION & OVERVIEW", "BotForge is a planned platform for designing and managing intelligent bots. It aims to make bot creation more approachable while keeping configuration, permissions and deployment choices understandable.", [
        { heading: "The opportunity", body: "Building a useful bot often requires connecting a model, writing instructions, selecting tools, handling secrets and testing failure cases. BotForge explores a guided environment that brings these steps together without hiding the risks of automation." },
        { heading: "Intended users", body: "The platform may serve developers, small businesses, educators and teams that want task-specific assistants. The first release should focus on a narrow set of reliable bot patterns instead of promising unrestricted autonomous agents." },
        { heading: "Core principles", body: "Bots should have a clear purpose, visible instructions, scoped tools and a testable record of what they can do. Human approval should be required before consequential external actions.", points: ["Simple bot setup and configuration", "Provider choice and transparent model settings", "Permission-scoped tools", "Testing, logs and controlled deployment"] },
        { heading: "Current status", body: "BotForge is a planning-stage initiative. The capabilities on these pages describe intended product direction, not a currently available hosted service." }
      ]),
      capabilities: page("A practical bot-building toolkit.", "02 · PRODUCTS & CAPABILITIES", "BotForge is planned around a lifecycle: create, configure, test, publish and maintain. Each step should make the bot's behaviour and access boundaries visible.", [
        { heading: "Bot builder", body: "A guided builder may let users define a bot's name, purpose, instructions, tone and supported tasks. Templates can help with common workflows, but users should be able to inspect and edit the actual configuration." },
        { heading: "Models, tools and integrations", body: "The platform may support multiple AI providers and selected integrations. Provider availability, costs and terms should be shown before activation. Secrets must be stored securely and never exposed in client-side code.", points: ["Model and provider configuration", "Reusable prompt and workflow templates", "Permission-scoped integrations", "Secret handling and connection status"] },
        { heading: "Testing and monitoring", body: "A test workspace should allow users to try representative inputs, inspect outputs and identify unsafe or unreliable behaviour before publishing. Logs should support debugging while respecting privacy and retention controls." },
        { heading: "Deployment and lifecycle", body: "Future deployment options may include web chat, embedded assistants or approved messaging channels. Each channel will need its own consent, rate-limit, security and platform-policy review." }
      ]),
      roadmap: page("Prototype first, automate responsibly.", "03 · ROADMAP & COLLABORATION", "The roadmap begins with a safe builder and test environment. Integrations and autonomous workflows should be added only after permissions and failure handling are proven.", [
        { heading: "Stage 1 · Bot configuration prototype", body: "Create a basic workspace for defining bot instructions, selecting a supported model and testing conversational behaviour. Keep the initial tool set small and read-only." },
        { heading: "Stage 2 · Controlled integrations", body: "Add selected integrations with explicit permission scopes, secure credential handling, audit trails and a clear disconnect path.", points: ["Tool permission review", "Human approval for external actions", "Rate limits and abuse controls", "Action logs and error recovery"] },
        { heading: "Stage 3 · Deployment and administration", body: "Introduce supported deployment channels, team roles and usage controls after end-to-end tests. Publish documented limits for each integration." },
        { heading: "How to collaborate", body: "Potential contributors include automation developers, security reviewers, business users and integration partners. Third-party integrations will be added only where terms and technical access permit." }
      ])
    }
  },
  fortisni: {
    name: "Fortisni", type: "AI Companion", status: "Concept",
    summary: "An expressive digital companion concept focused on useful conversation and context-aware interaction.",
    pages: {
      overview: page("A companion that helps without taking over.", "01 · VISION & OVERVIEW", "Fortisni is an AI companion concept intended to make digital interactions more approachable and responsive. It is envisioned as a companion layer that can support users in selected tasks while respecting user choice and boundaries.", [
        { heading: "The experience", body: "A companion should be more than an animated character. It should understand the immediate task, communicate clearly and offer useful next steps without pretending to have feelings, certainty or capabilities it does not possess." },
        { heading: "Where it may fit", body: "The concept has been explored for integration with products such as COOKSY, where a guided companion could help users navigate recipes and cooking steps. Other integrations would be evaluated separately rather than assumed.", points: ["Conversational help and contextual guidance", "A recognisable visual character", "Optional voice and camera-assisted interactions", "Product-specific assistance when integrated"] },
        { heading: "Trust and user control", body: "Users should control when the companion listens, uses a camera, stores preferences or sends information to an AI provider. Sensitive actions must be visible and permission-based." },
        { heading: "Current status", body: "Fortisni remains a concept and development initiative. Its future capabilities depend on product integration, model availability, privacy design and testing." }
      ]),
      capabilities: page("Personality, interaction and practical assistance.", "02 · PRODUCTS & CAPABILITIES", "Fortisni's planned experience combines a visual identity with context-aware assistance. The character should support the task rather than distract from it.", [
        { heading: "Conversational companion", body: "The companion may provide explanations, reminders and step-by-step guidance within a supported product. Responses should distinguish confirmed information from suggestions and ask for clarification when essential context is missing." },
        { heading: "Expressive visual layer", body: "A future character interface may respond to interaction with expressions, movement and state changes. Animation should remain lightweight, accessible and optional, with reduced-motion support.", points: ["Reactive character states", "Accessible motion and sound controls", "Consistent character presentation", "Clear busy, listening and response states"] },
        { heading: "Voice and camera-assisted features", body: "Voice interaction and camera-based analysis are possible future directions. They require explicit permission, clear recording indicators, careful data handling and an alternative path for users who do not want to enable them." },
        { heading: "Context-aware product integration", body: "In a COOKSY context, Fortisni could help explain a recipe step, respond to a user's cooking question or guide an interactive demonstration. It should not claim to detect food safety or doneness accurately without validated sensing and testing." }
      ]),
      roadmap: page("A responsible companion roadmap.", "03 · ROADMAP & COLLABORATION", "The roadmap focuses on useful conversational behaviour and a stable character experience before adding sensors or complex integrations.", [
        { heading: "Stage 1 · Character and conversation", body: "Define the character's role, tone, boundaries and core interaction states. Test a simple conversational experience with clear user controls." },
        { heading: "Stage 2 · Product integration", body: "Prototype integration with a focused product workflow, starting with contextual help and guided steps. Evaluate whether the companion improves task completion rather than merely adding animation.", points: ["Context hand-off with user consent", "Task-specific guidance", "Accessibility and reduced-motion testing", "Feedback and quality evaluation"] },
        { heading: "Stage 3 · Voice and visual understanding", body: "Explore voice and camera features only after privacy controls, permission flows and on-device versus provider processing choices are documented and tested." },
        { heading: "How to collaborate", body: "Character designers, conversational UX researchers, accessibility specialists and AI engineers may contribute to the concept. Any external data or model integration requires a documented privacy and security review." }
      ])
    }
  },
  cooksy: {
    name: "COOKSY", type: "Food Technology & Cooking Platform", status: "Planning",
    summary: "A food-tech platform concept connecting recipe discovery, guided cooking, meal planning and local food discovery.",
    pages: {
      overview: page("Make everyday cooking easier to plan and enjoy.", "01 · VISION & OVERVIEW", "COOKSY is a planned food technology platform designed to support people before, during and after cooking. It brings together recipe discovery, practical cooking guidance, meal planning and ideas for reducing food waste.", [
        { heading: "The everyday challenge", body: "People often struggle to decide what to cook, use ingredients before they expire, adapt recipes to a budget or follow unfamiliar cooking steps. Food discovery is also fragmented between recipes, grocery lists and local food sellers." },
        { heading: "A connected food experience", body: "COOKSY explores a single experience for discovering meals, understanding ingredients, following instructions and planning purchases. It is intended for home cooks and food explorers, with room for families and local food businesses.", points: ["Recipes and personalised discovery", "Step-by-step cooking assistance", "Meal and shopping planning", "Local food and seller discovery"] },
        { heading: "Practical and inclusive design", body: "The product should account for available ingredients, time, skill level, dietary preferences and budget where users choose to provide them. Suggestions should be flexible and should not present general recipe advice as medical nutrition guidance." },
        { heading: "Current status", body: "COOKSY is in planning and development. Feature concepts described here are intended scope, not confirmation that every AI, marketplace or shopping integration is available." }
      ]),
      capabilities: page("From recipe discovery to the cooking process.", "02 · PRODUCTS & CAPABILITIES", "COOKSY is envisioned as a set of connected tools. The initial product should make recipe browsing and guided cooking dependable before adding complex marketplace or sensor-driven features.", [
        { heading: "Recipe and meal intelligence", body: "Users may discover recipes by ingredient, cuisine, time, skill level or available budget. A meal planner could organise meals across a week and generate an editable shopping list. Users should be able to adjust servings and substitute ingredients with clear notes.", points: ["Recipe search and collections", "Ingredient substitutions and serving adjustment", "Family meal planning", "Budget-aware meal suggestions"] },
        { heading: "Fortisni cooking companion", body: "An integrated companion may explain steps, answer cooking questions and provide context-aware prompts. The planned AI Cooking Motion Engine could demonstrate actions such as stirring, flipping, chopping, pouring, kneading, simmering, frying, roasting, folding, whisking and grinding, with show, slow-motion, repeat and why controls. These demonstrations are instructional animations, not proof of real-time physical sensing." },
        { heading: "Food waste and pantry support", body: "Future tools may help track pantry items, remind users about expiry dates and suggest recipes for leftovers. Users must be able to correct inventory information because the system cannot assume it knows what is actually in a kitchen." },
        { heading: "Food discovery and commerce", body: "A later marketplace may help users discover nearby food sellers, menus or grocery options. Ordering, payments, delivery and live availability require verified partners and operational support before they can be offered." }
      ]),
      roadmap: page("Build the kitchen companion in stages.", "03 · ROADMAP & COLLABORATION", "COOKSY's development path prioritises the core recipe and cooking experience, then expands into planning, food waste and commerce after the foundations are tested.", [
        { heading: "Stage 1 · Recipe foundation", body: "Complete the recipe data model, discovery interface, saved recipes, serving adjustments and core cooking-step experience. Validate accessibility and mobile usability." },
        { heading: "Stage 2 · AI cooking assistance", body: "Add provider-backed assistance with clear limits, then prototype reusable cooking-motion demonstrations. Test whether each animation accurately communicates the action and does not mislead users about heat, timing or food safety.", points: ["Context-aware recipe assistance", "Motion demonstrations with repeat and slow controls", "Voice guidance as an optional mode", "Clear source and uncertainty cues"] },
        { heading: "Stage 3 · Planning and food waste", body: "Introduce meal planning, shopping lists, budget suggestions, pantry and expiry workflows. Allow users to edit all inferred or imported information." },
        { heading: "Stage 4 · Local food ecosystem", body: "Explore verified seller listings, menu discovery and commerce integrations. Launch only when seller onboarding, availability, support, payment and fulfilment responsibilities are defined." },
        { heading: "How to collaborate", body: "Home cooks, chefs, food educators, nutrition professionals, local sellers and software contributors may help test specific workflows. Commercial partnerships are subject to separate agreement." }
      ])
    }
  },
  vayro: {
    name: "VAYRO", type: "Footwear & Commerce", status: "In Development",
    summary: "A footwear commerce concept focused on product discovery and a future connection between customers, brands and independent sellers.",
    pages: {
      overview: page("A more considered way to discover footwear.", "01 · VISION & OVERVIEW", "VAYRO is R-Alpha's footwear and commerce initiative. Its direction is to create a focused shopping experience for footwear, with room for owned products and selected partner or independent sellers.", [
        { heading: "The opportunity", body: "Footwear discovery can be difficult when product details, sizing, seller trust and availability are spread across multiple storefronts. VAYRO explores a more organised experience with clear product information and a consistent customer journey." },
        { heading: "India-first direction", body: "The initial market direction is India, with expansion considered only after product-market fit, fulfilment and customer support are validated. The platform should not imply nationwide delivery or seller coverage until those services are operational." },
        { heading: "Customer and seller needs", body: "Customers need accurate sizing, materials, images, price and return information. Sellers need a manageable way to present products, update stock and respond to customer questions.", points: ["Clear product descriptions and sizing information", "Transparent pricing and availability", "Seller identity and product provenance", "Support and return information before checkout"] },
        { heading: "Current status", body: "VAYRO is in development. Product ranges, seller partnerships, fulfilment coverage and live purchasing features will be described as available only after verification." }
      ]),
      capabilities: page("A focused footwear shopping experience.", "02 · PRODUCTS & CAPABILITIES", "VAYRO's planned capabilities cover product discovery, product information and seller workflows. Commerce functions should be introduced only when inventory and fulfilment can be supported reliably.", [
        { heading: "Product catalogue", body: "The catalogue may organise footwear by type, size, use, style and price range. Product pages should include accurate images, materials, care information, size guidance and availability where those details are supplied and verified." },
        { heading: "Customer experience", body: "A future storefront may support search, filters, saved items, comparison and a straightforward checkout. Any size recommendation feature should explain its basis and avoid guaranteeing fit.", points: ["Search and category browsing", "Size and fit guidance", "Wishlist and product comparison", "Order status and support pathways when operational"] },
        { heading: "Seller and partner tools", body: "A seller portal may support product submissions, stock updates, order handling and basic performance information. Seller onboarding should include identity and product checks appropriate to the business model." },
        { heading: "Brand and product development", body: "VAYRO may explore its own footwear products alongside partner listings. Product quality, sourcing, labelling and claims must be validated before publication. No manufacturing or supplier relationship is implied until agreed." }
      ]),
      roadmap: page("Validate the product before scaling the marketplace.", "03 · ROADMAP & COLLABORATION", "The roadmap begins with a focused catalogue and customer experience. Seller scale and geographic expansion depend on reliable sourcing, stock accuracy and support.", [
        { heading: "Stage 1 · Brand and catalogue foundation", body: "Define the product categories, product information standard, customer journey and initial brand presentation. Prepare accurate catalogue content and test mobile browsing." },
        { heading: "Stage 2 · Storefront and operations", body: "Build core catalogue, search, product detail and order workflows. Test stock updates, order communication, cancellations and returns before broad promotion.", points: ["Product data and image quality checks", "Inventory and order status workflow", "Customer support and return policy", "Secure checkout only after payment integration review"] },
        { heading: "Stage 3 · Seller network", body: "Invite selected sellers after onboarding criteria and responsibilities are documented. Monitor fulfilment quality and customer outcomes before adding more sellers." },
        { heading: "How to collaborate", body: "Footwear designers, manufacturers, distributors, retailers and e-commerce specialists may be potential partners. Product supply, commissions, exclusivity and investment terms require separate written agreements." }
      ])
    }
  },
  "r-trade": {
    name: "R-Trade", type: "B2B Marketplace", status: "Planning",
    summary: "A business-to-business marketplace concept for discovering suppliers, products and commercial relationships.",
    pages: {
      overview: page("Make business discovery more structured.", "01 · VISION & OVERVIEW", "R-Trade is a planned B2B marketplace concept intended to improve how businesses discover suppliers, products and potential commercial partners.", [
        { heading: "The business problem", body: "Finding reliable suppliers can involve fragmented directories, informal referrals and repeated manual checks. Buyers need comparable product and supplier information, while sellers need a credible way to reach relevant business customers." },
        { heading: "A marketplace with trust at its centre", body: "R-Trade explores structured business profiles, product listings and enquiry workflows. It should make it easier to start a conversation while clearly distinguishing a listed business from a verified supplier or an endorsed partner." },
        { heading: "Who it may serve", body: "Potential users include manufacturers, wholesalers, distributors, retailers, institutional buyers and service providers. The initial categories and geography should be selected through research rather than launching an unmanageable all-category directory.", points: ["Business and supplier discovery", "Structured product and service listings", "Buyer enquiries and quote requests", "Clear business verification indicators"] },
        { heading: "Current status", body: "R-Trade is a planning-stage marketplace concept. Supplier coverage, transaction handling and verification services are not represented as live." }
      ]),
      capabilities: page("Discovery, enquiries and business workflows.", "02 · PRODUCTS & CAPABILITIES", "The platform is planned to support the early stages of a B2B relationship. Transaction, logistics and financial services would require additional operational and regulatory review.", [
        { heading: "Business profiles", body: "Profiles may include business category, location, products, operating details and contact preferences. Verification badges should be tied to a documented check and should state what was actually verified." },
        { heading: "Product and service catalogue", body: "Listings should use consistent categories, units, specifications and minimum order information where supplied. Buyers need enough detail to compare offers without assuming every listing is independently audited.", points: ["Category-based discovery", "Specifications and quantity information", "Supplier location and service coverage", "Listing status and update date"] },
        { heading: "Enquiry and quotation workflows", body: "Buyers may send structured enquiries and request quotations. Sellers should be able to respond, ask for clarification and manage the status of an enquiry. Contact information and documents should be shared with appropriate access controls." },
        { heading: "Partner operations", body: "Future tools may include inventory, order coordination, finance or analytics. These functions should be introduced only after user roles, data access, audit records and support responsibilities are defined." }
      ]),
      roadmap: page("Start with trusted discovery, then add transactions.", "03 · ROADMAP & COLLABORATION", "R-Trade should validate demand in a focused category before attempting a broad marketplace. Trust and data quality are more important than the number of listings.", [
        { heading: "Stage 1 · Market and category research", body: "Select an initial business category, interview buyers and suppliers, define listing standards and establish a transparent verification process." },
        { heading: "Stage 2 · Directory and enquiry MVP", body: "Launch a limited directory with business profiles, structured listings and enquiry management. Measure whether users find relevant suppliers and receive useful responses.", points: ["Supplier onboarding checklist", "Listing review and update process", "Enquiry workflow and notifications", "Abuse reporting and moderation"] },
        { heading: "Stage 3 · Operational tools", body: "Consider quote comparison, order coordination and inventory features based on validated user needs. Payments, escrow, logistics or credit products require separate legal, financial and operational due diligence." },
        { heading: "How to collaborate", body: "Manufacturers, wholesalers, distributors, trade associations and business software providers may be relevant collaborators. Listings do not constitute an endorsement, and partnership status must be explicit." }
      ])
    }
  },
  "r-alpha-ayurveda": {
    name: "R-Alpha Ayurveda", type: "Consumer Wellness Products", status: "Planning",
    summary: "A consumer wellness initiative exploring everyday personal-care products with careful formulation and transparent product information.",
    pages: {
      overview: page("Everyday care, developed with responsibility.", "01 · VISION & OVERVIEW", "R-Alpha Ayurveda is an early consumer wellness initiative exploring personal-care products inspired by familiar ingredients and everyday routines. The goal is to develop products with clear information, responsible claims and attention to quality.", [
        { heading: "Product direction", body: "The initial exploration has included concepts such as neem and multani mitti face packs, shampoo and cream. These are product concepts, not a statement that finished, tested or commercially available products currently exist." },
        { heading: "Customer needs", body: "Customers deserve understandable ingredient lists, directions, warnings and realistic expectations. Product presentation should avoid exaggerated claims about curing conditions or guaranteeing results.", points: ["Clear ingredients and intended use", "Transparent directions and precautions", "Consistent quality and packaging", "Honest claims supported by evidence"] },
        { heading: "Responsible development", body: "Traditional ingredients can be part of product inspiration, but safety, stability, contamination control and suitability still require appropriate testing. Traditional use alone is not proof that a finished formulation is safe for every person." },
        { heading: "Current status", body: "The initiative is in planning. No product should be presented as certified, clinically proven, manufactured at scale or available for purchase unless the relevant evidence and approvals exist." }
      ]),
      capabilities: page("Product concepts and quality foundations.", "02 · PRODUCTS & CAPABILITIES", "The initial product exploration focuses on a small personal-care range. Each formulation must be assessed individually, with appropriate testing and compliant labelling before sale.", [
        { heading: "Face-care concepts", body: "Neem and multani mitti face-pack concepts may be explored for cosmetic cleansing and care purposes. Ingredient quality, formulation balance, microbial safety, skin compatibility and clear use instructions need to be assessed before a product is released." },
        { heading: "Hair-care concepts", body: "A shampoo concept may be evaluated for cleansing performance, scalp compatibility, stability and packaging. Claims about hair growth, treatment or prevention of medical conditions should not be made without suitable evidence and regulatory review." },
        { heading: "Cream and moisturising concepts", body: "A cream concept may focus on texture, usability and moisturising performance. Preservative efficacy, stability, packaging compatibility and skin safety are important development requirements.", points: ["Ingredient and supplier documentation", "Stability and microbial testing", "Packaging compatibility", "Clear label directions and warnings"] },
        { heading: "Quality and compliance", body: "Before commercial release, the project must identify applicable Indian cosmetic rules, manufacturing requirements, labelling obligations and quality responsibilities. Supplier and manufacturing claims must be documented." }
      ]),
      roadmap: page("From concept to a responsible product range.", "03 · ROADMAP & COLLABORATION", "The roadmap prioritises formulation review and safety before branding or sales expansion. Product launch timing will depend on testing, compliant manufacturing and supply readiness.", [
        { heading: "Stage 1 · Product brief and research", body: "Define the intended use, target customer, ingredient rationale, product format and claims for each concept. Review applicable regulations and identify qualified formulation and manufacturing support." },
        { heading: "Stage 2 · Formulation and testing", body: "Develop prototypes with qualified partners and conduct appropriate stability, microbiological, packaging and safety assessments. Revise or discontinue concepts that do not meet quality requirements.", points: ["Documented ingredient specifications", "Prototype and stability records", "Safety and compatibility assessment", "Regulatory and label review"] },
        { heading: "Stage 3 · Pilot and customer feedback", body: "If testing and compliance requirements are met, consider a controlled pilot with clear instructions and a feedback process. Monitor complaints and maintain traceability for batches." },
        { heading: "How to collaborate", body: "Cosmetic chemists, qualified manufacturers, packaging suppliers, quality specialists and regulatory advisers may be potential partners. No certification, manufacturing agreement or clinical validation is claimed at this stage." }
      ])
    }
  }
};

export const ventureSlugs = Object.keys(ventureContent);
export const ventureSections = [
  { slug: "overview", label: "Overview", description: "Vision, purpose and intended users" },
  { slug: "capabilities", label: "Products & capabilities", description: "Planned features, services and use cases" },
  { slug: "roadmap", label: "Roadmap & collaboration", description: "Development stages and ways to contribute" }
] as const;
