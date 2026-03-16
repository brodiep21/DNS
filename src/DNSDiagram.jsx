import { useState } from "react";

const COLORS = {
  bg: "#0a0e1a",
  surface: "#111827",
  surfaceHover: "#1a2237",
  border: "#1e293b",
  borderActive: "#3b82f6",
  text: "#e2e8f0",
  textMuted: "#94a3b8",
  textDim: "#64748b",
  accent: "#3b82f6",
  accentGlow: "rgba(59, 130, 246, 0.15)",
  green: "#10b981",
  greenGlow: "rgba(16, 185, 129, 0.15)",
  amber: "#f59e0b",
  amberGlow: "rgba(245, 158, 11, 0.15)",
  purple: "#a78bfa",
  purpleGlow: "rgba(167, 139, 250, 0.15)",
  red: "#f43f5e",
  redGlow: "rgba(244, 63, 94, 0.15)",
  cyan: "#22d3ee",
  cyanGlow: "rgba(34, 211, 238, 0.15)",
};

const recordTypes = [
  {
    id: "a",
    label: "A Record",
    color: COLORS.accent,
    glow: COLORS.accentGlow,
    icon: "🎯",
    short: "Maps domain → IPv4 address",
    detail: `An A record (Address Record) is the most fundamental DNS record type. It maps a domain name directly to an IPv4 address.\n\nIn our Squarespace → Netlify setup, you'd create an A record pointing your root domain (example.com) to Netlify's load balancer IP (e.g., 75.2.60.5).\n\nWhen someone types your domain, the DNS resolver looks up the A record and says "Oh, example.com lives at IP 75.2.60.5" — then routes the browser there.\n\nWHY it matters: Without this, there's no way for the internet to know which physical server your domain name corresponds to. Domain names are for humans; IP addresses are for machines. The A record is the bridge.`,
    example: `example.com.    A    75.2.60.5`,
  },
  {
    id: "aaaa",
    label: "AAAA Record",
    color: COLORS.purple,
    glow: COLORS.purpleGlow,
    icon: "🌐",
    short: "Maps domain → IPv6 address",
    detail: `An AAAA record (called "quad-A") does the same thing as an A record, but for IPv6 addresses instead of IPv4.\n\nIPv4 addresses look like 75.2.60.5 (32-bit, ~4.3 billion possible). We've essentially run out of these. IPv6 addresses look like 2600:1f18:24e6:b900::1 (128-bit, effectively infinite).\n\nNetlify provides both IPv4 and IPv6 addresses. You'd set the AAAA record to point to their IPv6 address for clients that support it.\n\nWHY it matters: Modern networks increasingly prefer IPv6. Having both A and AAAA records means your site is reachable by both old and new clients. It's called "dual-stack" — the resolver tries IPv6 first, falls back to IPv4 if needed.`,
    example: `example.com.    AAAA    2600:1f18:24e6:b900::1`,
  },
  {
    id: "cname",
    label: "CNAME Record",
    color: COLORS.green,
    glow: COLORS.greenGlow,
    icon: "🔗",
    short: "Aliases one domain → another domain",
    detail: `A CNAME record (Canonical Name) creates an alias — it says "this domain name is actually just another name for THAT domain name."\n\nThis is the most common way to point subdomains at Netlify. Instead of hardcoding IPs (which Netlify might change), you point to their DNS name:\n\nwww.example.com → your-site.netlify.app\n\nThe resolver sees the CNAME, follows it to your-site.netlify.app, then resolves THAT to get the actual IP.\n\nCRITICAL RULE: You CANNOT put a CNAME on a root/apex domain (example.com). CNAMEs at the apex break other records like MX (email). This is why root domains use A records and subdomains (www) use CNAMEs.\n\nWHY it matters: CNAMEs decouple you from IP addresses. If Netlify migrates servers and changes IPs, your CNAME still works because it points to their domain name, not their IP. It's the difference between giving someone a street address vs. GPS coordinates — if the street gets renamed, the GPS breaks.`,
    example: `www.example.com.    CNAME    your-site.netlify.app.`,
  },
  {
    id: "txt",
    label: "TXT Record",
    color: COLORS.amber,
    glow: COLORS.amberGlow,
    icon: "📝",
    short: "Stores arbitrary text (verification, SPF, etc.)",
    detail: `A TXT record stores arbitrary text data associated with your domain. It's the "sticky note" of DNS — used for many different verification and security purposes.\n\nCommon uses in our Squarespace/Netlify scenario:\n\n1. DOMAIN VERIFICATION: Netlify says "Prove you own this domain by adding this TXT record." They give you a random string, you add it, they query DNS and find it — ownership proved.\n\n2. SPF (email auth): Tells the world which servers can send email for your domain. Prevents spoofing.\n\n3. DKIM / DMARC: More email authentication standards stored as TXT records.\n\n4. SSL verification: Some certificate authorities use TXT records for domain validation (DNS-01 challenge in Let's Encrypt / ACME protocol).\n\nWHY it matters: TXT records are the backbone of domain ownership verification across the entire internet. Every time a service says "verify your domain," they almost always mean "add this TXT record." It works because only the domain owner (or someone with DNS panel access) can add records.`,
    example: `example.com.    TXT    "netlify-verification=abc123def456"\nexample.com.    TXT    "v=spf1 include:_spf.google.com ~all"`,
  },
  {
    id: "ns",
    label: "NS Record",
    color: COLORS.red,
    glow: COLORS.redGlow,
    icon: "🏛️",
    short: "Delegates DNS to nameservers",
    detail: `NS records (Name Server) tell the internet which DNS servers are authoritative for your domain — meaning "these servers hold the truth about my domain's records."\n\nWhen you buy a domain on Squarespace, the NS records default to Squarespace's nameservers. This means Squarespace's DNS servers are the authority for all your records.\n\nYou have two approaches with Netlify:\n\nOPTION A — Keep Squarespace as DNS authority: Leave NS records pointing at Squarespace. Manually add A/CNAME records in Squarespace's DNS panel.\n\nOPTION B — Delegate to Netlify DNS: Change NS records to point at Netlify's nameservers (dns1.p01.nsone.net, etc). Now Netlify controls ALL your DNS records.\n\nWHY it matters: NS records sit at the very top of the DNS hierarchy. They're the first thing resolved when looking up your domain. Getting these wrong = your entire domain goes dark. If you point NS to Netlify but configure records in Squarespace, nothing works — because nobody is asking Squarespace anymore.`,
    example: `example.com.    NS    dns1.p01.nsone.net.\nexample.com.    NS    dns2.p01.nsone.net.`,
  },
  {
    id: "mx",
    label: "MX Record",
    color: COLORS.cyan,
    glow: COLORS.cyanGlow,
    icon: "📧",
    short: "Routes email to mail servers",
    detail: `MX records (Mail Exchange) tell the internet where to deliver email for your domain. When someone sends an email to you@example.com, their mail server looks up the MX record to find your mail server.\n\nMX records have a PRIORITY number — lower = preferred. This allows failover:\n\nPriority 10 → primary mail server\nPriority 20 → backup mail server\n\nWHY this is relevant to our setup: If you move your NS records to Netlify, you MUST also recreate your MX records there, or email breaks. This is a classic gotcha — people delegate DNS to their hosting provider and forget that email routing lives in DNS too.\n\nAlso, this is exactly WHY you can't put a CNAME on a root domain — a CNAME would override the MX records, and suddenly nobody can email you.\n\nWHY it matters: DNS isn't just about websites. It's the routing layer for email, verification, and more. Whenever you touch DNS, think about the full picture — web AND email AND verification records all live here.`,
    example: `example.com.    MX    10 mail.example.com.\nexample.com.    MX    20 mail-backup.example.com.`,
  },
];

const flowSteps = [
  {
    id: 1,
    title: "User types example.com",
    icon: "👤",
    desc: "Browser needs an IP address. Checks local DNS cache first, then asks the OS resolver.",
  },
  {
    id: 2,
    title: "Recursive DNS Resolver",
    icon: "🔍",
    desc: "Usually your ISP or a public resolver (8.8.8.8, 1.1.1.1). It starts the lookup chain on your behalf. It doesn't know the answer — it goes hunting.",
  },
  {
    id: 3,
    title: "Root DNS Servers",
    icon: "🌍",
    desc: 'Says "I don\'t know example.com, but .com is handled by these TLD servers." There are 13 root server clusters worldwide.',
  },
  {
    id: 4,
    title: "TLD Nameservers (.com)",
    icon: "📂",
    desc: '"I don\'t know example.com either, but Squarespace\'s nameservers are authoritative for it." This info comes from the NS records set at the registrar.',
  },
  {
    id: 5,
    title: "Authoritative NS (Squarespace)",
    icon: "🏛️",
    desc: 'Squarespace\'s DNS server has your zone file. It finds the A record (75.2.60.5) or CNAME and returns it. "Here\'s where example.com lives."',
  },
  {
    id: 6,
    title: "Response cached & returned",
    icon: "💾",
    desc: "The resolver caches the answer (based on TTL) and returns the IP to your browser. Future lookups skip most of these steps until the TTL expires.",
  },
  {
    id: 7,
    title: "TLS/SSL Handshake with Netlify",
    icon: "🔒",
    desc: "Browser connects to Netlify's IP. Before any HTML loads, they perform a TLS handshake — exchanging certificates to establish an encrypted tunnel.",
  },
  {
    id: 8,
    title: "Website served over HTTPS",
    icon: "🌐",
    desc: "Netlify serves your site files over the encrypted connection. The padlock icon appears. The full loop — from domain name to rendered page — is complete.",
  },
];

const sslInfo = {
  title: "SSL/TLS Certificates — The Full Picture",
  sections: [
    {
      heading: "What is it?",
      body: `An SSL/TLS certificate is a cryptographic document that proves "yes, this server is legitimately example.com." It enables HTTPS — the encrypted version of HTTP.\n\nWithout it, traffic between the browser and server is plaintext. Anyone on the network (coffee shop WiFi, ISP, etc.) can read it.`,
    },
    {
      heading: "How Netlify handles it",
      body: `Netlify uses Let's Encrypt to auto-provision free SSL certificates for your custom domain. Here's the behind-the-scenes flow:\n\n1. You add your domain in Netlify and configure DNS records\n2. Netlify requests a cert from Let's Encrypt\n3. Let's Encrypt issues an ACME challenge — "prove you control this domain"\n4. Netlify responds (via HTTP-01 or DNS-01 challenge)\n5. Let's Encrypt validates and issues the certificate\n6. Netlify installs it on their edge servers\n7. Auto-renews every 90 days\n\nYou don't touch any of this — it's fully automated.`,
    },
    {
      heading: "DNS-01 vs HTTP-01 Challenges",
      body: `HTTP-01: Let's Encrypt tells Netlify "put this token at http://example.com/.well-known/acme-challenge/xyz". It fetches it. If the token is there, you control the server behind the domain. This is the most common method.\n\nDNS-01: Let's Encrypt says "add this TXT record: _acme-challenge.example.com → <token>". This proves you control DNS itself. Required for wildcard certs (*.example.com).\n\nWHY this matters: If your DNS isn't propagated yet or records are wrong, the challenge fails and you get no certificate. This is why Netlify often shows "Waiting for DNS propagation" — they literally can't get the cert until DNS is pointing at them.`,
    },
    {
      heading: "The Trust Chain",
      body: `Your browser doesn't just trust any certificate. There's a chain:\n\n• Root CA (Certificate Authority) — pre-installed in your OS/browser. These are the ultimate trust anchors (DigiCert, Let's Encrypt's ISRG Root, etc.)\n• Intermediate CA — signed by the Root CA. Does the actual cert issuance.\n• Your cert — signed by the Intermediate CA.\n\nThe browser walks this chain: "I trust ISRG Root → which signed R3 intermediate → which signed example.com's cert." If any link breaks, you get the scary "Your connection is not private" error.`,
    },
  ],
};

function RecordCard({ record, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: isActive ? record.glow : COLORS.surface,
        border: `1px solid ${isActive ? record.color : COLORS.border}`,
        borderRadius: 12,
        padding: "14px 16px",
        cursor: "pointer",
        textAlign: "left",
        transition: "all 0.2s ease",
        width: "100%",
        outline: "none",
        boxShadow: isActive ? `0 0 20px ${record.glow}` : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <span style={{ fontSize: 18 }}>{record.icon}</span>
        <span
          style={{
            color: record.color,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: "0.5px",
          }}
        >
          {record.label}
        </span>
      </div>
      <div style={{ color: COLORS.textMuted, fontSize: 12.5, lineHeight: 1.5 }}>
        {record.short}
      </div>
    </button>
  );
}

function FlowStep({ step, index }) {
  const isLeft = index % 2 === 0;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 16,
        flexDirection: isLeft ? "row" : "row-reverse",
        textAlign: isLeft ? "left" : "right",
        position: "relative",
      }}
    >
      <div
        style={{
          minWidth: 44,
          height: 44,
          borderRadius: "50%",
          background: `linear-gradient(135deg, ${COLORS.accent}, ${COLORS.purple})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          flexShrink: 0,
          boxShadow: `0 0 16px ${COLORS.accentGlow}`,
        }}
      >
        {step.icon}
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            color: COLORS.text,
            fontWeight: 700,
            fontSize: 14,
            marginBottom: 4,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          }}
        >
          <span style={{ color: COLORS.textDim, marginRight: 6 }}>
            {String(step.id).padStart(2, "0")}
          </span>
          {step.title}
        </div>
        <div style={{ color: COLORS.textMuted, fontSize: 13, lineHeight: 1.6 }}>
          {step.desc}
        </div>
      </div>
    </div>
  );
}

export default function DNSDiagram() {
  const [activeRecord, setActiveRecord] = useState(null);
  const [activeTab, setActiveTab] = useState("records");

  const selected = recordTypes.find((r) => r.id === activeRecord);

  const tabs = [
    { id: "records", label: "DNS Record Types" },
    { id: "flow", label: "Resolution Flow" },
    { id: "ssl", label: "SSL / TLS" },
    { id: "architecture", label: "Architecture Map" },
  ];

  return (
    <div
      style={{
        background: COLORS.bg,
        minHeight: "100vh",
        color: COLORS.text,
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${COLORS.bg}; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }
        pre { white-space: pre-wrap; word-break: break-all; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "32px 24px 0", maxWidth: 960, margin: "0 auto" }}>
        <div style={{ marginBottom: 6 }}>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: COLORS.accent,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            DNS Architecture Reference
          </span>
        </div>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "-0.5px",
            lineHeight: 1.2,
            marginBottom: 6,
          }}
        >
          Squarespace → DNS → Netlify
        </h1>
        <p style={{ color: COLORS.textMuted, fontSize: 14, lineHeight: 1.6 }}>
          How domain registration, DNS records, hosting, and SSL certificates all
          connect — and why each piece exists.
        </p>
      </div>

      {/* Tabs */}
      <div
        style={{
          maxWidth: 960,
          margin: "24px auto 0",
          padding: "0 24px",
          display: "flex",
          gap: 4,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: "none",
              border: "none",
              padding: "10px 16px",
              color: activeTab === tab.id ? COLORS.accent : COLORS.textDim,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              borderBottom: `2px solid ${
                activeTab === tab.id ? COLORS.accent : "transparent"
              }`,
              transition: "all 0.2s ease",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px" }}>
        {/* ── RECORDS TAB ── */}
        {activeTab === "records" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: 12,
                marginBottom: 24,
              }}
            >
              {recordTypes.map((r) => (
                <RecordCard
                  key={r.id}
                  record={r}
                  isActive={activeRecord === r.id}
                  onClick={() =>
                    setActiveRecord(activeRecord === r.id ? null : r.id)
                  }
                />
              ))}
            </div>

            {selected && (
              <div
                style={{
                  background: selected.glow,
                  border: `1px solid ${selected.color}33`,
                  borderRadius: 12,
                  padding: 24,
                  animation: "fadeIn 0.3s ease",
                }}
              >
                <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 16,
                  }}
                >
                  <span style={{ fontSize: 24 }}>{selected.icon}</span>
                  <h3
                    style={{
                      color: selected.color,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    {selected.label}
                  </h3>
                </div>
                <div
                  style={{
                    color: COLORS.text,
                    fontSize: 13.5,
                    lineHeight: 1.8,
                    whiteSpace: "pre-line",
                    marginBottom: 20,
                  }}
                >
                  {selected.detail}
                </div>
                <div
                  style={{
                    background: COLORS.bg,
                    borderRadius: 8,
                    padding: 16,
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  <div
                    style={{
                      color: COLORS.textDim,
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: 1.5,
                      marginBottom: 8,
                      fontFamily: "'JetBrains Mono', monospace",
                    }}
                  >
                    Example DNS Entry
                  </div>
                  <pre
                    style={{
                      color: selected.color,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 12.5,
                      lineHeight: 1.6,
                    }}
                  >
                    {selected.example}
                  </pre>
                </div>
              </div>
            )}

            {!selected && (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px 16px",
                  color: COLORS.textDim,
                  fontSize: 13,
                  border: `1px dashed ${COLORS.border}`,
                  borderRadius: 12,
                }}
              >
                ↑ Click any record type above to see a detailed breakdown
              </div>
            )}
          </div>
        )}

        {/* ── FLOW TAB ── */}
        {activeTab === "flow" && (
          <div>
            <p
              style={{
                color: COLORS.textMuted,
                fontSize: 13.5,
                lineHeight: 1.7,
                marginBottom: 28,
              }}
            >
              This is the exact sequence of events when someone types{" "}
              <code
                style={{
                  background: COLORS.surface,
                  padding: "2px 8px",
                  borderRadius: 4,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  color: COLORS.accent,
                }}
              >
                example.com
              </code>{" "}
              into their browser — from keystroke to rendered page.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {flowSteps.map((step, i) => (
                <FlowStep key={step.id} step={step} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* ── SSL TAB ── */}
        {activeTab === "ssl" && (
          <div>
            <h2
              style={{
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 8,
                color: COLORS.green,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              🔒 {sslInfo.title}
            </h2>
            <div
              style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 20 }}
            >
              {sslInfo.sections.map((s, i) => (
                <div
                  key={i}
                  style={{
                    background: COLORS.surface,
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 12,
                    padding: 20,
                  }}
                >
                  <h3
                    style={{
                      color: COLORS.green,
                      fontSize: 14,
                      fontWeight: 700,
                      fontFamily: "'JetBrains Mono', monospace",
                      marginBottom: 12,
                    }}
                  >
                    {s.heading}
                  </h3>
                  <div
                    style={{
                      color: COLORS.textMuted,
                      fontSize: 13.5,
                      lineHeight: 1.8,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {s.body}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ARCHITECTURE TAB ── */}
        {activeTab === "architecture" && (
          <div>
            <p
              style={{
                color: COLORS.textMuted,
                fontSize: 13.5,
                lineHeight: 1.7,
                marginBottom: 24,
              }}
            >
              High-level view of how the pieces connect. Squarespace owns the domain
              registration and (by default) runs the authoritative DNS. Netlify hosts
              your site and handles SSL.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Registrar */}
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.red}44`,
                  borderRadius: 12,
                  padding: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: COLORS.redGlow,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18,
                    }}
                  >
                    🏪
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 700, fontSize: 15,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: COLORS.red,
                      }}
                    >
                      Squarespace (Registrar)
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textDim }}>
                      You bought example.com here
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>
                  Squarespace registered your domain with the .com TLD registry (Verisign).
                  They set NS records so their nameservers are authoritative. Their DNS panel
                  is where you manage A, CNAME, TXT, and MX records that point traffic to Netlify.
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
                  {["NS Records", "A Records", "CNAME Records", "TXT Records", "MX Records"].map((tag) => (
                    <span
                      key={tag}
                      style={{
                        background: COLORS.redGlow, color: COLORS.red,
                        padding: "4px 10px", borderRadius: 6,
                        fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ textAlign: "center", color: COLORS.textDim, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
                ▼ A record → 75.2.60.5 &nbsp;&nbsp;|&nbsp;&nbsp; CNAME www → site.netlify.app
              </div>

              {/* DNS Layer */}
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.purple}44`,
                  borderRadius: 12,
                  padding: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: COLORS.purpleGlow,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18,
                    }}
                  >
                    🌐
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 700, fontSize: 15,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: COLORS.purple,
                      }}
                    >
                      DNS Resolution Layer
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textDim }}>
                      Root → TLD → Authoritative NS
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>
                  Recursive resolvers (like 1.1.1.1 or 8.8.8.8) walk the hierarchy: Root servers
                  → .com TLD servers → Squarespace's authoritative nameservers. The final answer
                  (an IP or CNAME) is cached according to the TTL value you set. Lower TTL = faster
                  propagation on changes, but more DNS queries. Higher TTL = better performance,
                  slower change propagation.
                </div>
              </div>

              <div style={{ textAlign: "center", color: COLORS.textDim, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
                ▼ Resolved IP: 75.2.60.5 → TCP connection initiated
              </div>

              {/* Netlify */}
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.green}44`,
                  borderRadius: 12,
                  padding: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: COLORS.greenGlow,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18,
                    }}
                  >
                    🚀
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 700, fontSize: 15,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: COLORS.green,
                      }}
                    >
                      Netlify (Hosting + CDN + SSL)
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textDim }}>
                      Your site lives here
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>
                  Once DNS resolves to Netlify's IP, the browser connects here. Netlify's edge
                  network handles three things: (1) TLS termination — presenting your SSL
                  certificate and establishing encryption, (2) CDN — serving your static assets
                  from the nearest edge node, and (3) Routing — matching the Host header
                  (example.com) to your specific Netlify site and serving the right files.
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
                  {["Let's Encrypt SSL", "CDN Edge Nodes", "Auto HTTPS Redirect", "Host Header Routing"].map((tag) => (
                    <span
                      key={tag}
                      style={{
                        background: COLORS.greenGlow, color: COLORS.green,
                        padding: "4px 10px", borderRadius: 6,
                        fontSize: 11, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ textAlign: "center", color: COLORS.textDim, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
                ▼ TLS handshake complete → encrypted HTTPS response
              </div>

              {/* Let's Encrypt */}
              <div
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.amber}44`,
                  borderRadius: 12,
                  padding: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: 8,
                      background: COLORS.amberGlow,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 18,
                    }}
                  >
                    🔐
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 700, fontSize: 15,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: COLORS.amber,
                      }}
                    >
                      Let's Encrypt (Certificate Authority)
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.textDim }}>
                      Issues & renews SSL certs via ACME
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>
                  Netlify automatically requests certificates from Let's Encrypt using the ACME
                  protocol. The challenge (usually HTTP-01) proves Netlify controls the domain.
                  Certs are issued for 90 days and auto-renewed. The TXT record-based DNS-01
                  challenge is used for wildcard certs. This is the "glue" between DNS and SSL —
                  the CA needs to verify domain ownership through one of these channels before
                  trusting the certificate.
                </div>
              </div>
            </div>

            {/* Key insight */}
            <div
              style={{
                marginTop: 24,
                background: COLORS.accentGlow,
                border: `1px solid ${COLORS.accent}44`,
                borderRadius: 12,
                padding: 20,
              }}
            >
              <div
                style={{
                  fontWeight: 700, fontSize: 14,
                  fontFamily: "'JetBrains Mono', monospace",
                  color: COLORS.accent, marginBottom: 10,
                }}
              >
                💡 Key Insight: Separation of Concerns
              </div>
              <div style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.8 }}>
                The registrar (Squarespace) and the host (Netlify) are completely independent
                services connected only by DNS records. Squarespace doesn't know or care that
                Netlify exists — it just serves whatever records you configure. Netlify doesn't
                know or care that Squarespace is your registrar — it just needs traffic arriving
                at its IPs with the right Host header. DNS is the universal "switchboard" that
                lets you mix and match any registrar with any host. This is exactly why you can
                buy a domain on Squarespace, host on Netlify, use Google Workspace for email, and
                have Cloudflare as your CDN — all for the same domain — just by setting the right records.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
