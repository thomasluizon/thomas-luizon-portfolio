// Each text of the page in English and in Portuguese.
// A title has two lines, and "|" divides them.
export const locales = ["en", "pt"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const htmlLang: Record<Locale, string> = { en: "en", pt: "pt-BR" };

const text = {
  "meta.title": ["Thomas Luizon | Senior Full-Stack Engineer", "Thomas Luizon | Engenheiro de Software Full-Stack Sênior"],
  "meta.description": [
    "Senior full-stack engineer building production systems, digital products, and Orbit with backend, cloud, frontend, and AI applied with product thinking.",
    "Engenheiro de software full-stack sênior focado em transformar backend, cloud, frontend e IA em produtos digitais bem acabados, com arquitetura sólida e visão de produto."],
  "skip": ["Skip to content", "Pular para o conteúdo"],
  "nav.about": ["About", "Sobre"],
  "nav.principles": ["Principles", "Princípios"],
  "nav.projects": ["Projects", "Projetos"],
  "nav.contact": ["Contact", "Contato"],
  "nav.menu": ["Menu", "Menu"],
  "nav.home": ["Thomas Luizon, start of the page", "Thomas Luizon, início da página"],
  "nav.main": ["Main", "Principal"],
  "nav.lang": ["Switch to Portuguese", "Mudar para inglês"],
  "motion.pause": ["Pause the animations", "Pausar as animações"],
  "motion.play": ["Play the animations", "Retomar as animações"],

  "hero.title": ["Thomas Luizon|Senior Full-Stack Engineer", "Thomas Luizon|Engenheiro de Software Full-Stack Sênior"],
  "hero.summary": [
    "I design and build reliable software across backend, cloud, frontend, and AI, turning complex technical decisions into products people can use with clarity.",
    "Crio produtos digitais de ponta a ponta, conectando backend, cloud, frontend e IA para tirar complexidade do caminho e entregar experiências claras, estáveis e fáceis de usar."],
  "hero.projects": ["See my work", "Ver meu trabalho"],

  "proof.0.big": ["6+ years", "6+ anos"],
  "proof.0.small": ["shipping production systems", "colocando sistemas em produção"],
  "proof.1.big": ["AI and cloud", "IA e cloud"],
  "proof.1.small": ["with infrastructure depth", "com boa bagagem em infraestrutura"],
  "proof.2.big": ["TypeScript and .NET", "TypeScript e .NET"],
  "proof.2.small": ["across the stack", "trabalhando juntos na stack"],
  "proof.3.big": ["Orbit", "Orbit"],
  "proof.3.small": ["founder and solo developer", "fundador e desenvolvedor solo"],

  "about.title": ["The full path,|from architecture to interface.", "O produto inteiro,|não só uma parte."],
  "about.0": [
    "I am a senior full-stack engineer who likes the full path from architecture to interface. My work usually connects backend reliability, cloud infra\u00ADstructure, frontend execution, and practical AI features.",
    "Sou engenheiro de software full-stack sênior e gosto de trabalhar no produto inteiro, não só em uma parte isolada. Normalmente estou entre backend, cloud, frontend e IA, conectando as peças para que a experiência final faça sentido."],
  "about.1": [
    "I care about products that feel simple because the system underneath is well designed. Good APIs, clear data flows, and thoughtful UI decisions should work together instead of competing for attention.",
    "Para mim, produto bom parece simples porque muita coisa foi bem resolvida por trás. APIs claras, fluxo de dados bem pensado e interface cuidadosa precisam se complementar."],
  "about.2": [
    "Orbit is the clearest example of that approach: a real product that I build across app, backend, AI flows, and brand.",
    "O Orbit resume bem esse jeito de trabalhar: app, backend, IA, marca e site construídos como partes do mesmo produto."],

  "stack.title": ["What I work with,|layer by layer.", "O que eu mais uso,|camada por camada."],
  "stack.hint": ["Choose a layer to pull it out of the stack.", "Escolha uma camada para puxar da pilha."],
  "stack.0.name": ["Interface", "Interface"],
  "stack.0.list": ["TypeScript, React, Vue.js, Next.js, Nuxt.js", "TypeScript, React, Vue.js, Next.js, Nuxt.js"],
  "stack.1.name": ["Backend", "Backend"],
  "stack.1.list": ["C#, .NET Core, ASP.NET Core, Python", "C#, .NET Core, ASP.NET Core, Python"],
  "stack.2.name": ["Data and delivery", "Dados e entrega"],
  "stack.2.list": ["SQL Server, Redis, Kafka, BFF, CI/CD", "SQL Server, Redis, Kafka, BFF, CI/CD"],
  "stack.3.name": ["Cloud and APIs", "Cloud e APIs"],
  "stack.3.list": ["AWS, Azure, AppConfig, Lambda, API design", "AWS, Azure, AppConfig, Lambda, design de APIs"],

  "principles.title": ["How I|make decisions.", "Como|eu decido."],
  "principles.0.title": ["AI has to earn its place.", "IA precisa fazer diferença."],
  "principles.0.body": ["If AI goes into the product, it should make a task clearer, faster, or easier.", "IA só entra quando deixa uma tarefa mais clara, mais rápida ou mais fácil."],
  "principles.1.title": ["Good architecture keeps the team moving.", "Boa arquitetura destrava o trabalho."],
  "principles.1.body": ["I prefer systems that are easy to understand, easy to change, and boring in the right places.", "Gosto de sistemas que o time entende rápido, muda com segurança e não criam complexidade onde ela não precisa existir."],
  "principles.2.title": ["Frontend and backend should be designed together.", "Frontend e backend nascem juntos."],
  "principles.2.body": ["The product feels better when interface, data model, and API decisions pull in the same direction.", "A experiência melhora quando interface, dados e API são pensados como partes do mesmo fluxo."],
  "principles.3.title": ["Ownership means staying with the problem.", "Ownership é continuar até resolver."],
  "principles.3.body": ["I like following the work from product decisions to rollout and the tradeoffs in between.", "Gosto de acompanhar o trabalho da decisão de produto ao rollout, incluindo os tradeoffs do caminho."],

  "orbit.role": ["Founder and solo developer", "Fundador e desenvolvedor solo"],
  "orbit.title": ["An AI that|tracks habits.", "Uma IA que|acompanha seus hábitos."],
  "orbit.intro": [
    "I built Orbit for adults who know what they want to do but struggle to keep a routine. You tell it what you did, and it tracks and adjusts your habits with less admin.",
    "Criei o Orbit para adultos que sabem o que querem fazer, mas têm dificuldade para manter uma rotina. Você conta o que fez, e ele registra e ajusta seus hábitos com menos trabalho."],
  "orbit.play": ["Get it on Google Play", "Baixe no Google Play"],
  "orbit.appStore": ["Download on the App Store", "Baixe na App Store"],
  "orbit.app": ["Open the web app", "Abrir o app web"],
  "orbit.alt": ["Orbit on Android logging a walk and moving two habits, waiting for approval", "Orbit no Android registrando uma caminhada e mudando dois hábitos, aguardando aprovação"],
  "orbit.0.title": ["A request becomes an action", "Um pedido vira uma ação"],
  "orbit.0.body": ["Describe the habit you want to build. Orbit proposes the change so you can review it before saving.", "Descreva o hábito que quer criar. O Orbit propõe a mudança para você revisar antes de salvar."],
  "orbit.1.title": ["Make room for starting again", "Espaço para recomeçar"],
  "orbit.1.body": ["Habits, goals, reminders, and a calendar share one routine. The design helps people return after a missed day.", "Hábitos, metas, lembretes e calendário fazem parte da mesma rotina. O design ajuda a voltar depois de um dia perdido."],
  "orbit.2.title": ["One product on every screen", "Um produto em todas as telas"],
  "orbit.2.body": ["Next.js, Expo / React Native and Tauri take Orbit to the web, phones and computers, on one .NET API and one PostgreSQL data model.", "Next.js, Expo / React Native e Tauri levam o Orbit para a web, o celular e o computador, com uma só API .NET e um só modelo de dados PostgreSQL."],
  "orbit.3.title": ["From decision to release", "Da decisão ao lançamento"],
  "orbit.3.body": ["I own product decisions, interface design, AI flows, infrastructure, and delivery.", "Cuido das decisões de produto, interface, fluxos de IA, infraestrutura e entrega."],

  "contact.title": ["Get in touch.|Let's talk.", "Vamos conversar.|Me chama."],
  "contact.body": [
    "If you need a senior full-stack engineer for AI-heavy products with strong systems and product taste, tell me what you're building.",
    "Se você está construindo um produto com IA, sistemas complexos ou uma experiência que precisa ser bem resolvida do backend à interface, me conta."],
  "contact.copy": ["Copy email", "Copiar e-mail"],
  "contact.copied": ["Email copied", "E-mail copiado"],
  "form.name": ["Name", "Nome"],
  "form.email": ["Email", "E-mail"],
  "form.message": ["Message", "Mensagem"],
  "form.name.hint": ["Your name", "Seu nome"],
  "form.email.hint": ["you@company.com", "nome@empresa.com"],
  "form.message.hint": ["Tell me what you're building.", "Me conta o que você está construindo."],
  "form.send": ["Send", "Enviar"],
  "form.invalid": ["Fill in your name, a valid email and a message.", "Preencha seu nome, um e-mail válido e a mensagem."],
  "form.sending": ["Sending...", "Enviando..."],
  "form.success": ["Message sent. I'll get back to you soon.", "Mensagem enviada. Te respondo em breve."],
  "form.slow": ["This is taking longer than usual. If you don't hear back from me, email me directly.", "Está demorando mais que o normal. Se eu não responder, me mande um e-mail direto."],
  "form.error": ["The form could not be submitted right now. Please email me directly.", "Não consegui enviar o formulário agora. Se puder, me mande um e-mail direto."],

  "foot.place": ["São Paulo, Brazil", "São Paulo, Brasil"],
  "foot.top": ["Back to the top", "Voltar ao topo"],
} satisfies Record<string, [string, string]>;

export type TextKey = keyof typeof text;
export const say = (key: TextKey, locale: Locale = defaultLocale): string => text[key][locale === "en" ? 0 : 1];
/** A title as HTML: one span for each line and one for each word, so that the words can come one by one. */
export function titleHtml(key: TextKey, locale: Locale = defaultLocale): string {
  let i = 0;
  const word = (w: string) => `<span class="w" style="--i:${i++}">${w}</span>`;
  return say(key, locale).split("|").map((line) => `<span>${line.split(" ").map(word).join(" ")}</span>`).join(" ");
}
export const chips = (key: TextKey, locale: Locale = defaultLocale): string[] => say(key, locale).split(", ");
