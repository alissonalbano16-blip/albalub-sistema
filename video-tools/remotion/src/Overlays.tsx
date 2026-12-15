import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { LightLeak } from "@remotion/light-leaks";
import { Emoji, type EmojiPos } from "./Emoji";
import { Cadeado, Icon, type IconName } from "./Icons";
import { Sfx } from "./motions/kit";
import { useSplit } from "./Split";
import { COLORS, fontFamily, textOutline } from "./theme";

type Base = { start: number; end: number };
export type Overlay = Base &
  (
    | { type: "counter"; prefix: string; value: number; suffix: string; label: string }
    | { type: "title"; text: string; icon?: "lock" }
    | {
        type: "headline";
        lines: { text: string; at: number; box?: boolean }[];
        side?: "center" | "right";
        centerAt?: number;
        stamp?: string;
        stampAt?: number;
        pulseAt?: number;
        top?: number; // altura do topo do título (padrão 150)
      }
    | { type: "roadmap"; text: string }
    | { type: "stage"; num: number; total: number; title: string }
    | { type: "tag"; text: string }
    | { type: "crack"; text: string }
    | { type: "reactions"; upAt: number; downAt: number }
    | { type: "hearts" }
    | { type: "share"; friendAt: number }
    | { type: "flow"; steps: { icon: IconName; label: string; at: number }[] }
    | { type: "growth"; label: string }
    | { type: "people" }
    | { type: "cta"; line1: string; line2: string }
    | { type: "emoji"; name: string; pos?: EmojiPos; size?: number }
    | { type: "leak"; seed?: number; hue?: number }
    | { type: "contato"; whatsapp: string; pix?: string; nome?: string }
    | { type: "faixa"; text: string; sub?: string; icon?: IconName; y?: number; destaque?: boolean }
    | { type: "regua"; de: string; para: string; desceAt: number; selo?: string; seloAt?: number }
    | { type: "placa"; label?: string; text: string; seta?: boolean }
    | { type: "carta"; foto: string; nome: string; posicao: string; nota: number; atributos: { k: string; v: number }[]; selo?: string; seloAt?: number }
  );

// Ícone de cada etapa da jornada
const ICONES_ETAPA: IconName[] = ["zap", "send", "infinity"];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};

// Saída suave nos últimos frames de cada overlay
const useSaida = (frames = 7) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [durationInFrames - frames, durationInFrames], [1, 0], clamp);
};

const pop = (frame: number, fps: number, delayS = 0, damping = 11) =>
  spring({ frame: frame - Math.round(delayS * fps), fps, config: { damping, stiffness: 200 } });


const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2, 7], [0, 0.18, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: "#fff", opacity: o }} />;
};

const Topo: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  top,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      right: 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

const Pilula: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      padding: "10px 28px",
      borderRadius: 999,
      background: COLORS.accent,
      color: COLORS.ink,
      fontFamily,
      fontWeight: 800,
      fontSize: 34,
      letterSpacing: 1,
      boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
      ...style,
    }}
  >
    {children}
  </div>
);

/* ───────────── Números ───────────── */

const Counter: React.FC<Extract<Overlay, { type: "counter" }>> = ({ prefix, value, suffix, label }) => {
  const { frame, fps } = useT();
  const saida = useSaida();
  const entrada = pop(frame, fps, 0, 12);
  const progresso = interpolate(frame, [0, 0.8 * fps], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const numero = Math.round(value * progresso).toLocaleString("pt-BR");
  const labelIn = pop(frame, fps, 0.45, 14);

  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="coins" volume={0.45} />
      <Sfx nome="ding" at={0.8} volume={0.3} />
      <Topo top={170} style={{ transform: `scale(${0.5 + 0.5 * entrada})`, opacity: entrada }}>
        <div
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 140,
            letterSpacing: -4,
            lineHeight: 1,
            color: COLORS.text,
            ...textOutline(8),
          }}
        >
          {prefix}
          <span style={{ color: COLORS.accent }}>{numero}</span>
          {suffix}
        </div>
        <Pilula style={{ marginTop: 18, transform: `translateY(${(1 - labelIn) * 30}px)`, opacity: labelIn }}>
          {label}
        </Pilula>
      </Topo>
    </AbsoluteFill>
  );
};

/* ───────────── Títulos ───────────── */

const Title: React.FC<Extract<Overlay, { type: "title" }>> = ({ text, icon }) => {
  const { frame, fps } = useT();
  const saida = useSaida(5);
  const entrada = pop(frame, fps, 0, 9);
  const abertura = interpolate(frame, [0.3 * fps, 0.45 * fps], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Flash />
      <Sfx nome="whoosh" volume={0.35} />
      {icon === "lock" && <Sfx nome="unlock" at={0.3} volume={0.5} />}
      <Topo
        top={icon ? 150 : 230}
        style={{ transform: `scale(${0.3 + 0.7 * entrada}) rotate(${(1 - entrada) * -6}deg)` }}
      >
        {icon === "lock" && (
          <div style={{ filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))", marginBottom: 6 }}>
            <Cadeado size={130} color={COLORS.accent} abertura={abertura} />
          </div>
        )}
        <div
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 104,
            letterSpacing: -3,
            lineHeight: 1,
            textAlign: "center",
            color: COLORS.text,
            ...textOutline(9),
          }}
        >
          {text}
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

/* ───────────── Jornada (3 etapas) ───────────── */

const NO = 78;
const TRILHO = 150;

// Trilho com os nós das etapas; `atual` 0 = nenhuma ativa
const Trilho: React.FC<{ total: number; atual: number; preenchido: number; aparecer: (i: number) => number }> = ({
  total,
  atual,
  preenchido,
  aparecer,
}) => {
  const { frame, fps } = useT();
  const pulso = atual ? 0.5 + 0.5 * Math.sin((frame / fps) * Math.PI * 2 * 1.2) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1;
        const feito = n < atual;
        const ativo = n === atual;
        const s = aparecer(i);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            {i > 0 && (
              <div style={{ width: TRILHO, height: 8, borderRadius: 8, background: "rgba(255,255,255,0.25)" }}>
                <div
                  style={{
                    width: `${Math.max(0, Math.min(1, preenchido - (i - 1))) * 100}%`,
                    height: "100%",
                    borderRadius: 8,
                    background: COLORS.accent,
                  }}
                />
              </div>
            )}
            <div
              style={{
                width: NO,
                height: NO,
                borderRadius: 999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: feito || ativo ? COLORS.accent : COLORS.glass,
                border: `4px solid ${feito || ativo ? COLORS.accent : "rgba(255,255,255,0.45)"}`,
                boxShadow: ativo
                  ? `0 0 0 ${6 + 8 * pulso}px ${COLORS.accent}${Math.round((0.35 - 0.2 * pulso) * 255).toString(16).padStart(2, "0")}, 0 8px 22px rgba(0,0,0,0.5)`
                  : "0 8px 22px rgba(0,0,0,0.5)",
                transform: `scale(${s})`,
              }}
            >
              <Icon
                name={feito ? "check" : ICONES_ETAPA[i] ?? "zap"}
                size={40}
                color={feito || ativo ? COLORS.ink : "rgba(255,255,255,0.8)"}
                stroke={feito ? 3.2 : 2.4}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Roadmap: React.FC<Extract<Overlay, { type: "roadmap" }>> = ({ text }) => {
  const { frame, fps } = useT();
  const saida = useSaida(5);
  const entrada = pop(frame, fps, 0, 10);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Flash />
      <Sfx nome="whoosh" volume={0.35} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} nome="pluck" at={0.2 + i * 0.14} volume={0.35} />
      ))}
      <Topo top={200} style={{ gap: 26, transform: `scale(${0.4 + 0.6 * entrada})` }}>
        <div
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 96,
            letterSpacing: -3,
            lineHeight: 1,
            color: COLORS.text,
            ...textOutline(8),
          }}
        >
          {text}
        </div>
        <Trilho total={3} atual={0} preenchido={0} aparecer={(i) => pop(frame, fps, 0.2 + i * 0.14, 9)} />
      </Topo>
    </AbsoluteFill>
  );
};

// Entra grande, o trilho avança até a etapa atual e depois encolhe para o topo
const Stage: React.FC<Extract<Overlay, { type: "stage" }>> = ({ num, total, title }) => {
  const { frame, fps } = useT();
  const saida = useSaida(8);
  const entrada = pop(frame, fps, 0, 12);
  const avanca = interpolate(frame, [0.15 * fps, 0.6 * fps], [num - 2, num - 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const chegou = pop(frame, fps, 0.55, 8);
  const recolhe = interpolate(frame, [1.15 * fps, 1.55 * fps], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const escala = interpolate(recolhe, [0, 1], [1.2, 0.86]) * (0.6 + 0.4 * entrada);
  const top = interpolate(recolhe, [0, 1], [300, 110]);

  return (
    <AbsoluteFill style={{ opacity: saida * entrada }}>
      <Flash />
      <Sfx nome="whoosh" volume={0.35} />
      <Sfx nome="ding" at={0.55} volume={0.3} />
      <Topo top={top} style={{ gap: 14, transform: `scale(${escala})`, transformOrigin: "50% 0%" }}>
        <Trilho
          total={total}
          atual={num}
          preenchido={avanca}
          aparecer={(i) => (i + 1 === num ? 0.85 + 0.15 * chegou : 1)}
        />
        <div
          style={{
            fontFamily,
            fontWeight: 800,
            fontSize: 50,
            lineHeight: 1.05,
            letterSpacing: -0.5,
            textAlign: "center",
            whiteSpace: "pre-line",
            color: COLORS.text,
            ...textOutline(6),
          }}
        >
          <span style={{ color: COLORS.accent }}>{num}.</span> {title}
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

const Tag: React.FC<Extract<Overlay, { type: "tag" }>> = ({ text }) => {
  const { frame, fps } = useT();
  const saida = useSaida(8);
  const entrada = pop(frame, fps, 0, 14);
  return (
    <AbsoluteFill style={{ opacity: saida * entrada }}>
      <Sfx nome="pop" volume={0.3} />
      <Topo top={252} style={{ transform: `translateY(${(1 - entrada) * -20}px)` }}>
        <div
          style={{
            padding: "8px 22px",
            borderRadius: 10,
            border: `2px solid ${COLORS.accent}`,
            background: COLORS.glass,
            fontFamily,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 3,
            color: COLORS.accent,
          }}
        >
          {text}
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

/* ───────────── Etapa 1: quebra de crença ───────────── */

const ZIGUE = [
  [52, 0],
  [46, 25],
  [57, 50],
  [44, 75],
  [50, 100],
];

const Crack: React.FC<Extract<Overlay, { type: "crack" }>> = ({ text }) => {
  const { frame, fps } = useT();
  const entrada = pop(frame, fps, 0, 10);
  const risco = interpolate(frame, [0.45 * fps, 0.6 * fps], [0, 1], clamp);
  const quebra = interpolate(frame, [0.68 * fps, 1.5 * fps], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const tremor = frame > 0.45 * fps && frame < 0.68 * fps ? Math.sin(frame * 3) * 6 : 0;

  const zigue = ZIGUE.map(([x, y]) => `${x}% ${y}%`);
  const esquerda = `polygon(0 0, ${zigue.join(", ")}, 0 100%)`;
  const direita = `polygon(100% 0, ${zigue.join(", ")}, 100% 100%)`;

  const cartao = (clip: string, lado: -1 | 1) => (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: clip,
        transform: `translate(${lado * quebra * 90}px, ${quebra * quebra * 260}px) rotate(${lado * quebra * 18}deg)`,
        opacity: 1 - quebra,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 22,
          background: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily,
          fontWeight: 900,
          fontSize: 68,
          letterSpacing: 2,
          color: COLORS.ink,
        }}
      >
        {text}
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <Sfx nome="pop" volume={0.35} />
      <Sfx nome="glass" at={0.5} volume={0.55} />
      <Topo top={330}>
        <div
          style={{
            position: "relative",
            width: 470,
            height: 130,
            transform: `translateX(${tremor}px) scale(${0.5 + 0.5 * entrada}) rotate(-3deg)`,
            filter: "drop-shadow(0 12px 26px rgba(0,0,0,0.55))",
          }}
        >
          {cartao(esquerda, -1)}
          {cartao(direita, 1)}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 1 - quebra }}
          >
            <polyline
              points={ZIGUE.map(([x, y]) => `${x},${y}`).join(" ")}
              fill="none"
              stroke={COLORS.ink}
              strokeWidth={5}
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - risco}
            />
          </svg>
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

const Reactions: React.FC<Extract<Overlay, { type: "reactions" }>> = ({ upAt, downAt }) => {
  const { frame, fps } = useT();
  const saida = useSaida(8);
  const balao = (at: number, lado: -1 | 1, label: string) => {
    const s = pop(frame, fps, at, 8);
    const balanco = Math.sin((frame / fps - at) * 9) * 10 * Math.exp(-(frame / fps - at) * 2.5);
    return (
      <div
        style={{
          position: "absolute",
          top: 360,
          [lado < 0 ? "left" : "right"]: 70,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          transform: `scale(${s}) rotate(${frame / fps > at ? balanco : 0}deg)`,
        }}
      >
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 999,
            background: lado < 0 ? COLORS.accent : "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 12px 28px rgba(0,0,0,0.5)",
          }}
        >
          <Icon name="thumbUp" size={76} color={COLORS.ink} stroke={2.4} style={lado > 0 ? { transform: "rotate(180deg)" } : {}} />
        </div>
        <Pilula style={{ fontSize: 26, padding: "6px 18px", background: COLORS.glass, color: "#fff" }}>{label}</Pilula>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="pop" at={upAt} volume={0.4} />
      <Sfx nome="pop" at={downAt} volume={0.4} />
      {balao(upAt, -1, "CONCORDA")}
      {balao(downAt, 1, "DISCORDA")}
    </AbsoluteFill>
  );
};

// Corações subindo pelas laterais (engajamento)
const CORACOES = [
  { x: 90, d: 0, s: 1, w: 0 },
  { x: 960, d: 0.08, s: 0.8, w: 1 },
  { x: 160, d: 0.18, s: 0.7, w: 2 },
  { x: 890, d: 0.26, s: 1.1, w: 3 },
  { x: 60, d: 0.36, s: 0.9, w: 4 },
  { x: 990, d: 0.44, s: 0.75, w: 5 },
  { x: 130, d: 0.55, s: 0.85, w: 6 },
  { x: 920, d: 0.62, s: 0.95, w: 7 },
];

const Hearts: React.FC = () => {
  const { t } = useT();
  return (
    <AbsoluteFill>
      <Sfx nome="pluck" volume={0.35} />
      <Sfx nome="pluck" at={0.3} volume={0.3} />
      {CORACOES.map((c, i) => {
        const p = (t - c.d) / 1.1;
        if (p < 0 || p > 1) return null;
        const y = interpolate(p, [0, 1], [1150, 420], { easing: Easing.out(Easing.quad) });
        const x = c.x - 40 + Math.sin(p * Math.PI * 2 + c.w) * 30;
        const o = interpolate(p, [0, 0.1, 0.75, 1], [0, 1, 1, 0]);
        const s = c.s * interpolate(p, [0, 0.15], [0.3, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${s})` }}>
            <Icon name="heart" size={84} color="#fff" fill="#FF3B5C" stroke={1.4} style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.5))" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ───────────── Etapa 2: compartilhamento ───────────── */

const P0 = { x: 110, y: 330 };
const P1 = { x: 540, y: -60 };
const P2 = { x: 900, y: 230 };
const bezier = (t: number) => ({
  x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t ** 2 * P2.x,
  y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t ** 2 * P2.y,
});

const Share: React.FC<Extract<Overlay, { type: "share" }>> = ({ friendAt }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(8);
  const voo = interpolate(t, [0.1, 1.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pos = bezier(voo);
  const prox = bezier(Math.min(1, voo + 0.01));
  const angulo = (Math.atan2(prox.y - pos.y, prox.x - pos.x) * 180) / Math.PI;
  const aviao = interpolate(t, [0.95, 1.15], [1, 0], clamp);
  const pontos = Array.from({ length: 24 }, (_, i) => i / 24).filter((k) => k < voo - 0.04);
  const amigos = [0, 1, 2].map((i) => pop(frame, fps, friendAt + i * 0.12, 9));

  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="whoosh" at={0.1} volume={0.4} />
      <Sfx nome="pop" at={friendAt} volume={0.35} />
      <div style={{ position: "absolute", top: 260, left: 0, width: 1080, height: 520 }}>
        {pontos.map((k) => {
          const p = bezier(k);
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: p.x - 6,
                top: p.y - 6,
                width: 12,
                height: 12,
                borderRadius: 99,
                background: COLORS.accent,
                boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
              }}
            />
          );
        })}
        <div
          style={{
            position: "absolute",
            left: pos.x - 60,
            top: pos.y - 60,
            opacity: aviao,
            transform: `rotate(${angulo + 45}deg)`,
            filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))",
          }}
        >
          <Icon name="send" size={120} color={COLORS.ink} fill={COLORS.accent} stroke={1.6} />
        </div>
        {/* Amigos que recebem o conteúdo */}
        {amigos.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: P2.x - 70 + (i - 1) * 78,
              top: P2.y + 20 + (i === 1 ? 0 : 36),
              width: 104,
              height: 104,
              borderRadius: 999,
              background: i === 1 ? COLORS.accent : "#fff",
              border: "4px solid #111",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${s})`,
              zIndex: i === 1 ? 2 : 1,
              boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
            }}
          >
            <Icon name="user" size={58} color={COLORS.ink} stroke={2.6} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Etapa 3: comentário → link → produto ───────────── */

const Flow: React.FC<Extract<Overlay, { type: "flow" }>> = ({ steps }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(8);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      {steps.map((s, i) => (
        <Sfx key={i} nome="pop" at={s.at} volume={0.4} />
      ))}
      <Topo top={320}>
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          {steps.map((s, i) => {
            const e = pop(frame, fps, s.at, 9);
            const seta = interpolate(t, [s.at - 0.25, s.at], [0, 1], clamp);
            return (
              <div key={i} style={{ display: "flex", alignItems: "flex-start" }}>
                {i > 0 && (
                  <div style={{ width: 90, height: 120, display: "flex", alignItems: "center" }}>
                    <svg width={90} height={30} viewBox="0 0 90 30" style={{ opacity: seta > 0 ? 1 : 0 }}>
                      <line x1={6} y1={15} x2={6 + 70 * seta} y2={15} stroke={COLORS.accent} strokeWidth={7} strokeLinecap="round" />
                      {seta > 0.9 && (
                        <path d="M66 4 L82 15 L66 26" fill="none" stroke={COLORS.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                      )}
                    </svg>
                  </div>
                )}
                <div
                  style={{
                    width: 200,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 12,
                    transform: `scale(${e})`,
                    opacity: Math.min(1, e * 2),
                  }}
                >
                  <div
                    style={{
                      width: 120,
                      height: 120,
                      borderRadius: 30,
                      background: i === steps.length - 1 ? COLORS.accent : COLORS.glass,
                      border: `4px solid ${COLORS.accent}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
                    }}
                  >
                    <Icon name={s.icon} size={64} color={i === steps.length - 1 ? COLORS.ink : COLORS.accent} stroke={2.2} />
                  </div>
                  <div
                    style={{
                      fontFamily,
                      fontWeight: 800,
                      fontSize: 28,
                      letterSpacing: 1,
                      color: COLORS.text,
                      ...textOutline(5),
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

// Gráfico subindo (o Instagram ranqueia e entrega para mais gente)
const PONTOS_GRAFICO = [
  [0, 150],
  [70, 138],
  [140, 142],
  [210, 118],
  [280, 104],
  [350, 70],
  [420, 30],
  [470, 4],
];

const Growth: React.FC<Extract<Overlay, { type: "growth" }>> = ({ label }) => {
  const { frame, fps } = useT();
  const saida = useSaida(6);
  const entrada = pop(frame, fps, 0, 12);
  const desenho = interpolate(frame, [0.2 * fps, 1.1 * fps], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const d = PONTOS_GRAFICO.map(([x, y], i) => `${i ? "L" : "M"}${x + 30} ${y + 20}`).join(" ");
  const area = `${d} L500 190 L30 190 Z`;
  const ultimo = PONTOS_GRAFICO[PONTOS_GRAFICO.length - 1];
  const seta = pop(frame, fps, 1.05, 8);

  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="rise" at={0.2} volume={0.3} />
      <Topo top={300} style={{ transform: `scale(${0.6 + 0.4 * entrada})`, opacity: entrada }}>
        <div
          style={{
            width: 580,
            padding: "22px 26px 18px",
            borderRadius: 30,
            background: COLORS.glass,
            border: "2px solid rgba(255,255,255,0.15)",
            boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: COLORS.text }}>{label}</div>
            <div
              style={{
                fontFamily,
                fontWeight: 800,
                fontSize: 30,
                color: COLORS.ink,
                background: COLORS.accent,
                borderRadius: 12,
                padding: "2px 14px",
                transform: `scale(${seta})`,
              }}
            >
              ↑ {Math.round(desenho * 340)}%
            </div>
          </div>
          <svg width={528} height={200} viewBox="0 0 528 200">
            <defs>
              <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.45} />
                <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
              </linearGradient>
              <clipPath id="revela">
                <rect x={0} y={0} width={30 + 470 * desenho + 10} height={200} />
              </clipPath>
            </defs>
            <path d={area} fill="url(#g)" clipPath="url(#revela)" />
            <path
              d={d}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - desenho}
            />
            <circle cx={ultimo[0] + 30} cy={ultimo[1] + 20} r={12 * seta} fill="#fff" stroke={COLORS.accent} strokeWidth={5} />
          </svg>
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

// Multidão aparecendo (o conteúdo chega para mais pessoas)
const People: React.FC = () => {
  const { frame, fps } = useT();
  const saida = useSaida(6);
  const colunas = 7;
  const linhas = 2;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="pluck" volume={0.3} />
      <Sfx nome="pluck" at={0.2} volume={0.3} />
      <Topo top={320} style={{ gap: 14 }}>
        {Array.from({ length: linhas }, (_, l) => (
          <div key={l} style={{ display: "flex", gap: 14 }}>
            {Array.from({ length: colunas }, (_, c) => {
              const dist = Math.abs(c - (colunas - 1) / 2) + l * 0.6;
              const s = pop(frame, fps, dist * 0.05, 9);
              const destaque = (c + l) % 3 === 0;
              return (
                <div
                  key={c}
                  style={{
                    width: 96,
                    height: 96,
                    borderRadius: 999,
                    background: destaque ? COLORS.accent : "#fff",
                    border: "4px solid #111",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${s})`,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.45)",
                  }}
                >
                  <Icon name="user" size={52} color={COLORS.ink} stroke={2.6} />
                </div>
              );
            })}
          </div>
        ))}
      </Topo>
    </AbsoluteFill>
  );
};

/* ───────────── CTA ───────────── */

const Cta: React.FC<Extract<Overlay, { type: "cta" }>> = ({ line1, line2 }) => {
  const { frame, fps } = useT();
  const entrada = pop(frame, fps, 0, 10);
  const pulso = 1 + 0.03 * Math.sin((frame / fps) * Math.PI * 2 * 1.4);
  const quique = Math.abs(Math.sin((frame / fps) * Math.PI * 2)) * -16;

  return (
    <AbsoluteFill>
      <Flash />
      <Sfx nome="whoosh" volume={0.35} />
      <Sfx nome="ding" at={0.2} volume={0.35} />
      <Topo top={150} style={{ transform: `scale(${(0.4 + 0.6 * entrada) * pulso})`, opacity: entrada }}>
        <div style={{ transform: `translateY(${quique}px)`, filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.5))" }}>
          <Icon name="comment" size={110} color={COLORS.ink} fill={COLORS.accent} stroke={1.6} />
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily,
            fontWeight: 800,
            fontSize: 54,
            letterSpacing: 6,
            color: COLORS.text,
            ...textOutline(7),
          }}
        >
          {line1}
        </div>
        <div
          style={{
            marginTop: 10,
            padding: "14px 38px",
            borderRadius: 22,
            background: COLORS.accent,
            boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
            fontFamily,
            fontWeight: 900,
            fontSize: 74,
            letterSpacing: -1,
            color: COLORS.ink,
          }}
        >
          {line2}
        </div>
      </Topo>
    </AbsoluteFill>
  );
};


/* ───────────── Headline de abertura ───────────── */

// Linhas entram de baixo com desfoque; `box: true` vira faixa amarela com texto preto (revelada por wipe).
// `*palavra*` = destaque amarelo. Começa ao lado (side "right", menor) e desliza para o centro em `centerAt`.
const Destaque: React.FC<{ text: string; cor?: string }> = ({ text, cor = COLORS.accent }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((parte, i) =>
      parte.startsWith("*") ? (
        <span key={i} style={{ color: cor }}>
          {parte.slice(1, -1)}
        </span>
      ) : (
        <span key={i}>{parte}</span>
      ),
    )}
  </>
);

const Headline: React.FC<Extract<Overlay, { type: "headline" }>> = ({ lines, side, centerAt, stamp, stampAt, pulseAt, top = 150 }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(8);
  const lado = side === "right" ? 1 : 0;
  const centro = centerAt === undefined ? 0 : interpolate(t, [centerAt, centerAt + 0.5], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const x = 540 + 205 * lado * (1 - centro);
  const escala = 1 - 0.32 * lado * (1 - centro);
  const fundo = interpolate(t, [0, 0.4], [0, 1], clamp);
  const pulso = pulseAt === undefined ? 0 : interpolate(t, [pulseAt, pulseAt + 0.1, pulseAt + 0.4], [0, 1, 0], clamp);
  const selo = stampAt === undefined ? 0 : interpolate(t, [stampAt, stampAt + 0.2], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });

  return (
    <AbsoluteFill style={{ opacity: saida }}>
      {lines.map((l, i) => (
        <Sfx key={i} nome={l.box ? "whoosh" : "pop"} at={l.at} volume={l.box ? 0.4 : 0.3} />
      ))}
      {stamp && stampAt !== undefined && <Sfx nome="coins" at={stampAt} volume={0.45} />}
      {centerAt !== undefined && <Sfx nome="swoosh-up" at={centerAt} volume={0.25} />}
      {pulseAt !== undefined && <Sfx nome="ding" at={pulseAt} volume={0.35} />}

      {/* sombra para leitura sobre o vídeo */}
      <AbsoluteFill
        style={{
          opacity: fundo,
          background: `radial-gradient(ellipse 620px 360px at ${x}px 300px, rgba(0,0,0,0.6), rgba(0,0,0,0) 100%)`.replace("300px", `${top + 150}px`),
        }}
      />

      <div
        style={{
          position: "absolute",
          left: x,
          top,
          transform: `translateX(-50%) scale(${escala})`,
          transformOrigin: "50% 0",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {lines.map((l, i) => {
          const k = pop(frame, fps, l.at, 14);
          const base: React.CSSProperties = {
            fontFamily,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: -3,
            whiteSpace: "nowrap",
            transform: `translateY(${(1 - k) * 60}px)`,
            filter: `blur(${Math.max(0, 1 - k) * 14}px)`,
            opacity: Math.min(1, k * 2),
          };
          if (l.box) {
            const wipe = interpolate(t, [l.at + 0.05, l.at + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            return (
              <div key={i} style={{ ...base, position: "relative", transform: `${base.transform} rotate(-2deg) scale(${1 + 0.08 * pulso})` }}>
                <div
                  style={{
                    padding: "10px 30px 14px",
                    borderRadius: 18,
                    background: COLORS.accent,
                    color: COLORS.ink,
                    fontSize: 108,
                    clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0 round 18px)`,
                    boxShadow: `0 0 ${40 + 60 * pulso}px ${COLORS.accent}88`,
                  }}
                >
                  <Destaque text={l.text} cor="#fff" />
                </div>
              </div>
            );
          }
          const ultima = i === lines.length - 1;
          return (
            <div key={i} style={{ ...base, position: "relative", fontSize: 100, color: COLORS.text, ...textOutline(9) }}>
              <Destaque text={l.text} />
              {ultima && stamp && selo > 0 && (
                <div
                  style={{
                    position: "absolute",
                    left: "100%",
                    top: "50%",
                    marginLeft: 18,
                    transform: `translateY(-50%) rotate(12deg) scale(${2.2 - 1.2 * selo})`,
                    opacity: Math.min(1, selo * 1.5),
                    padding: "8px 18px",
                    borderRadius: 16,
                    border: `6px solid ${COLORS.accent}`,
                    background: "rgba(0,0,0,0.55)",
                    color: COLORS.accent,
                    fontSize: 64,
                    letterSpacing: -1,
                    WebkitTextStroke: 0,
                    textShadow: "none",
                    boxShadow: `0 0 30px ${COLORS.accent}66`,
                  }}
                >
                  {stamp}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Contato (WhatsApp / PIX) ───────────── */

// Cartão compacto no topo: ícone + WhatsApp grande, linha do PIX com o nome do titular.
const Contato: React.FC<Extract<Overlay, { type: "contato" }>> = ({ whatsapp, pix, nome }) => {
  const { frame, fps } = useT();
  const saida = useSaida(6);
  const k = pop(frame, fps, 0, 12);
  const k2 = pop(frame, fps, 0.35, 12);
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="pop" volume={0.35} />
      <Topo top={150} style={{ transform: `translateY(${(1 - k) * -60}px)`, opacity: k }}>
        <div
          style={{
            background: "linear-gradient(160deg, rgba(38,38,44,0.94), rgba(18,18,22,0.94))",
            border: `3px solid ${COLORS.accent}`,
            borderRadius: 34,
            padding: "26px 44px",
            boxShadow: `0 20px 50px rgba(0,0,0,0.55), 0 0 40px ${COLORS.accent}44`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            fontFamily,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <Icon name="phone" size={54} color={COLORS.accent} stroke={2.4} />
            <div style={{ fontSize: 30, fontWeight: 700, color: COLORS.muted, letterSpacing: 2 }}>WHATSAPP</div>
          </div>
          <div style={{ fontSize: 76, fontWeight: 900, color: COLORS.accent, letterSpacing: -1, lineHeight: 1 }}>{whatsapp}</div>
          {pix && (
            <div style={{ opacity: k2, transform: `scale(${0.9 + 0.1 * k2})`, textAlign: "center", marginTop: 4 }}>
              <div style={{ fontSize: 34, fontWeight: 800, color: COLORS.text }}>
                <span style={{ color: COLORS.ink, background: COLORS.accent, borderRadius: 10, padding: "2px 12px", marginRight: 12 }}>PIX</span>
                {pix}
              </div>
              {nome && <div style={{ fontSize: 28, fontWeight: 600, color: COLORS.muted, marginTop: 8 }}>{nome}</div>}
            </div>
          )}
        </div>
      </Topo>
    </AbsoluteFill>
  );
};

/* ───────────── Carta de jogador (paródia de anúncio de reforço) ───────────── */

// Fundo escurece, carta dourada/azul gira para a frente com brilho passando,
// atributos sobem um a um e o carimbo bate. Tempos relativos ao start do overlay.
const Carta: React.FC<Extract<Overlay, { type: "carta" }>> = ({ foto, nome, posicao, nota, atributos, selo, seloAt = 2.6 }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(6);
  const entra = spring({ frame: frame - 6, fps, config: { damping: 13, stiffness: 120 } });
  const flash = interpolate(t, [0, 0.08, 0.35], [0, 1, 0], clamp);
  const brilho = interpolate(t, [0.7, 1.4], [-40, 140], clamp);
  const carimbo = interpolate(t, [seloAt, seloAt + 0.18], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const ouro = "#F4D27A";
  const W = 640;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="whoosh" at={0.15} volume={0.45} />
      <Sfx nome="rise" at={0.2} volume={0.35} />
      <Sfx nome="unlock" at={0.75} volume={0.35} />
      {atributos.map((a, i) => (
        <Sfx key={a.k} nome="pop" at={1.3 + i * 0.22} volume={0.3} />
      ))}
      {selo && <Sfx nome="ding" at={seloAt} volume={0.45} />}

      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(10,10,12,0.55), rgba(10,10,12,0.92))`, opacity: Math.min(1, t * 3) }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${COLORS.accent}55, transparent 55%)`, opacity: entra }} />

      <div
        style={{
          position: "absolute",
          left: 540 - W / 2,
          top: 230,
          width: W,
          height: 960,
          transform: `perspective(1600px) rotateY(${(1 - entra) * 160}deg) scale(${0.6 + 0.4 * entra})`,
          opacity: Math.min(1, entra * 2),
          borderRadius: 48,
          padding: 10,
          background: `linear-gradient(160deg, ${ouro}, #B8862F 45%, ${ouro} 70%, #8C6420)`,
          boxShadow: `0 40px 90px rgba(0,0,0,0.7), 0 0 80px ${ouro}66`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 40,
            overflow: "hidden",
            background: `linear-gradient(170deg, #12305E, #0B1A33 60%, #050B16)`,
            fontFamily,
          }}
        >
          <Img src={staticFile(foto)} style={{ position: "absolute", left: 40, top: 60, width: 560, height: 500, objectFit: "cover", objectPosition: "50% 20%", borderRadius: 28, border: `4px solid ${ouro}` }} />
          <div style={{ position: "absolute", left: 30, top: 30, display: "flex", flexDirection: "column", alignItems: "center", background: "rgba(5,11,22,0.85)", borderRadius: 22, padding: "10px 18px", border: `3px solid ${ouro}` }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: ouro, lineHeight: 1 }}>{nota}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#fff", letterSpacing: 2 }}>{posicao}</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 580, textAlign: "center", fontSize: 64, fontWeight: 900, color: "#fff", letterSpacing: 1 }}>{nome}</div>
          <div style={{ position: "absolute", left: 44, right: 30, top: 685, display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 14, columnGap: 30 }}>
            {atributos.map((a, i) => {
              const k = pop(frame, fps, 1.3 + i * 0.22, 12);
              return (
                <div key={a.k} style={{ display: "flex", alignItems: "baseline", gap: 14, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
                  <span style={{ fontSize: 44, fontWeight: 900, color: ouro }}>{a.v}</span>
                  <span style={{ fontSize: 26, fontWeight: 700, color: "#fff", whiteSpace: "nowrap" }}>{a.k}</span>
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${brilho}%`, width: "30%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.35), transparent)", transform: "skewX(-15deg)" }} />
        </div>
      </div>

      {selo && carimbo > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              padding: "14px 40px",
              borderRadius: 18,
              border: `7px solid ${COLORS.accent}`,
              color: COLORS.accent,
              background: "rgba(0,0,0,0.6)",
              fontFamily,
              fontWeight: 900,
              fontSize: 84,
              letterSpacing: 2,
              transform: `rotate(-8deg) scale(${2.4 - 1.4 * carimbo})`,
              opacity: Math.min(1, carimbo * 1.5),
              boxShadow: `0 0 50px ${COLORS.accent}88`,
            }}
          >
            {selo}
          </div>
        </div>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ───────────── Placa de setor (pendurada, balançando) ───────────── */

// Placa de escritório que cai do teto presa por dois cabos e balança até parar; seta quicando aponta para baixo.
const Placa: React.FC<Extract<Overlay, { type: "placa" }>> = ({ label = "SETOR", text, seta = true }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(6);
  const cai = spring({ frame, fps, config: { damping: 9, stiffness: 140 } });
  const balanco = Math.sin(t * 7) * 9 * Math.exp(-t * 2.2);
  const quique = Math.abs(Math.sin(t * 6)) * 22;
  const topo = 170;
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="whip" volume={0.4} />
      <Sfx nome="ding" at={0.35} volume={0.45} />
      <div style={{ position: "absolute", left: 540, top: 0, transform: `translateY(${(cai - 1) * 600}px) rotate(${balanco}deg)`, transformOrigin: "50% 0" }}>
        {[-260, 260].map((dx) => (
          <div key={dx} style={{ position: "absolute", left: dx - 2, top: 0, width: 4, height: topo, background: "linear-gradient(#999, #ddd)" }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: -400,
            top: topo,
            width: 800,
            padding: "26px 30px 32px",
            boxSizing: "border-box",
            borderRadius: 26,
            background: "linear-gradient(170deg, #1E4FA8, #0F2C66)",
            border: "8px solid #F2F2F2",
            boxShadow: `0 30px 60px rgba(0,0,0,0.55), 0 0 50px ${COLORS.accent}55`,
            textAlign: "center",
            fontFamily,
          }}
        >
          <div style={{ display: "inline-block", fontSize: 34, fontWeight: 800, letterSpacing: 6, color: "#0F2C66", background: "#F2F2F2", borderRadius: 999, padding: "4px 26px" }}>{label}</div>
          <div style={{ marginTop: 14, fontSize: 82, fontWeight: 900, color: "#fff", lineHeight: 1.02, letterSpacing: -1, whiteSpace: "pre-line" }}>{text}</div>
        </div>
        {seta && (
          <div style={{ position: "absolute", left: -55, top: topo + 330 + quique, opacity: interpolate(t, [0.4, 0.6], [0, 1], clamp) }}>
            <Icon name="arrowRight" size={110} color={COLORS.accent} stroke={3.2} style={{ transform: "rotate(90deg)", filter: `drop-shadow(0 0 18px ${COLORS.accent})` }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Régua de altura (antes → depois) ───────────── */

// Régua vertical na lateral esquerda; o marcador começa em `de` e despenca até `para` em `desceAt`
// (tempos relativos ao start), com tremida e carimbo opcional.
const Regua: React.FC<Extract<Overlay, { type: "regua" }>> = ({ de, para, desceAt, selo, seloAt }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(6);
  const entra = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const TOPO = 300;
  const ALT = 900;
  const desce = interpolate(t, [desceAt, desceAt + 0.35], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const quica = spring({ frame: frame - Math.round((desceAt + 0.35) * fps), fps, config: { damping: 7, stiffness: 260 } });
  const y = TOPO + ALT * 0.5 * desce + (desce >= 1 ? (1 - quica) * -18 : 0);
  const tremor = t > desceAt + 0.35 && t < desceAt + 0.7 ? Math.sin(t * 90) * 6 : 0;
  const k = seloAt === undefined ? 0 : interpolate(t, [seloAt, seloAt + 0.18], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const label = desce < 0.5 ? de : para;
  return (
    <AbsoluteFill style={{ opacity: saida, transform: `translateX(${(1 - entra) * -260 + tremor}px)` }}>
      <Sfx nome="pop" volume={0.3} />
      <Sfx nome="whip" at={desceAt} volume={0.45} />
      <Sfx nome="glass" at={desceAt + 0.35} volume={0.35} />
      {selo && seloAt !== undefined && <Sfx nome="ding" at={seloAt} volume={0.4} />}
      {/* fita métrica */}
      <div style={{ position: "absolute", left: 60, top: TOPO - 30, width: 90, height: ALT + 60, borderRadius: 14, background: "linear-gradient(90deg, #F7D54A, #E8B923)", boxShadow: "0 18px 40px rgba(0,0,0,0.5)", border: "3px solid #1a1a1a", overflow: "hidden" }}>
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: 30 + i * (ALT / 34), width: i % 5 === 0 ? 50 : 26, height: 4, background: "#1a1a1a" }} />
        ))}
      </div>
      {/* marcador */}
      <div style={{ position: "absolute", left: 150, top: y - 46, display: "flex", alignItems: "center" }}>
        <div style={{ width: 0, height: 0, borderTop: "26px solid transparent", borderBottom: "26px solid transparent", borderRight: `30px solid ${COLORS.accent}` }} />
        <div style={{ fontFamily, fontWeight: 900, fontSize: 64, color: "#fff", background: COLORS.accent, padding: "6px 22px", borderRadius: 16, boxShadow: `0 0 30px ${COLORS.accent}88`, whiteSpace: "nowrap" }}>{label}</div>
      </div>
      {/* altura antiga riscada */}
      {desce >= 1 && (
        <div style={{ position: "absolute", left: 180, top: TOPO - 40, fontFamily, fontWeight: 900, fontSize: 50, color: "rgba(255,255,255,0.85)", ...textOutline(6) }}>
          <span style={{ textDecoration: "line-through", textDecorationColor: "#FF3B30", textDecorationThickness: 8 }}>{de}</span>
        </div>
      )}
      {selo && k > 0 && (
        <div style={{ position: "absolute", left: 200, top: TOPO + ALT * 0.5 + 90, transform: `rotate(-10deg) scale(${2.3 - 1.3 * k})`, opacity: Math.min(1, k * 1.5), fontFamily, fontWeight: 900, fontSize: 96, color: "#FF3B30", border: "8px solid #FF3B30", borderRadius: 20, padding: "4px 26px", background: "rgba(0,0,0,0.55)" }}>
          {selo}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ───────────── Faixa de informação (posição livre) ───────────── */

// Cartão horizontal que entra deslizando, com ícone, título e subtítulo. `y` posiciona na tela
// (útil quando o topo já tem um título fixo na arte). `destaque` = fundo na cor de destaque e pulso.
const Faixa: React.FC<Extract<Overlay, { type: "faixa" }>> = ({ text, sub, icon, y = 540, destaque }) => {
  const { frame, fps, t } = useT();
  const saida = useSaida(6);
  const k = pop(frame, fps, 0, 13);
  const k2 = pop(frame, fps, 0.18, 13);
  const pulso = destaque ? 1 + 0.035 * Math.sin(t * 7) : 1;
  const fundo = destaque ? COLORS.accent : "linear-gradient(160deg, rgba(20,24,34,0.94), rgba(8,10,16,0.94))";
  const corTexto = destaque ? COLORS.ink : "#fff";
  return (
    <AbsoluteFill style={{ opacity: saida }}>
      <Sfx nome="whoosh" volume={0.3} />
      <Sfx nome="pop" at={0.18} volume={0.3} />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: y,
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "18px 30px",
          borderRadius: 26,
          background: fundo,
          border: `3px solid ${COLORS.accent}`,
          boxShadow: `0 18px 40px rgba(0,0,0,0.55), 0 0 40px ${COLORS.accent}55`,
          transform: `translateX(${(1 - k) * -1100}px) scale(${pulso})`,
          fontFamily,
        }}
      >
        {icon && (
          <div style={{ width: 92, height: 92, flexShrink: 0, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", background: destaque ? "rgba(0,0,0,0.85)" : `${COLORS.accent}22`, border: `2px solid ${COLORS.accent}` }}>
            <Icon name={icon} size={54} color={COLORS.accent} stroke={2.4} />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, opacity: k2, transform: `translateX(${(1 - k2) * -40}px)` }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: corTexto, lineHeight: 1.02, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{text}</div>
          {sub && <div style={{ fontSize: 30, fontWeight: 700, color: destaque ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.75)", whiteSpace: "nowrap" }}>{sub}</div>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const COMPONENTES: { [K in Overlay["type"]]: React.FC<any> } = {
  faixa: Faixa,
  regua: Regua,
  placa: Placa,
  contato: Contato,
  carta: Carta,
  counter: Counter,
  title: Title,
  headline: Headline,
  roadmap: Roadmap,
  stage: Stage,
  tag: Tag,
  crack: Crack,
  reactions: Reactions,
  hearts: Hearts,
  share: Share,
  flow: Flow,
  growth: Growth,
  people: People,
  cta: Cta,
  emoji: ({ name, pos, size }) => (
    <>
      <Sfx nome="pluck" volume={0.2} />
      <Emoji name={name} pos={pos} size={size} />
    </>
  ),
  // Luz de vazamento (light leak) nas viradas de etapa
  leak: ({ seed = 0, hue = 0 }) => (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55 }}>
      <LightLeak seed={seed} hueShift={hue} />
    </AbsoluteFill>
  ),
};

export const Overlays: React.FC<{ overlays: Overlay[] }> = ({ overlays }) => {
  const { fps } = useVideoConfig();
  const split = useSplit();
  return (
    <AbsoluteFill>
      {overlays.map((o, i) => {
        const Comp = COMPONENTES[o.type];
        const de = Math.round(o.start * fps);
        const dur = Math.max(1, Math.round((o.end - o.start) * fps));
        // Na tela dividida o painel de cima é do motion: overlays somem (menos a luz)
        const visivel = o.type === "leak" ? 1 : 1 - split;
        return (
          <Sequence key={i} from={de} durationInFrames={dur} layout="none">
            <AbsoluteFill style={{ opacity: visivel }}>
              <Comp {...o} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
