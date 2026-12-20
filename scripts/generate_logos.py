from pathlib import Path
from xml.sax.saxutils import escape


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets" / "logos"

ROLES = [
    ("direction", "DIRECTION", "DIR", "#42a5ff", "M256 87l131 75v151l-131 75-131-75V162z"),
    ("superviseur", "SUPERVISEUR", "SUP", "#68c5ff", "M256 83l145 55v111c0 104-64 159-145 204-81-45-145-100-145-204V138z"),
    ("administrateur", "ADMINISTRATEUR", "ADM", "#8ba6ff", "M256 83l145 55v111c0 104-64 159-145 204-81-45-145-100-145-204V138z"),
    ("moderateur-junior", "MODÉRATEUR JUNIOR", "MJ", "#8a70ff", "M256 78l155 90v176l-155 90-155-90V168z"),
    ("moderateur-titulaire", "MODÉRATEUR TITULAIRE", "MT", "#6f7dff", "M256 78l155 90v176l-155 90-155-90V168z"),
    ("moderateur-senior", "MODÉRATEUR SÉNIOR", "MS", "#aa77ff", "M256 78l155 90v176l-155 90-155-90V168z"),
    ("animateur-junior", "ANIMATEUR JUNIOR", "AJ", "#ffae58", "M256 72l38 113 118-31-68 102 101 66-122 5-15 121-52-111-107 60 58-107-108-56 121 8z"),
    ("animateur", "ANIMATEUR", "AN", "#ff7d69", "M256 72l38 113 118-31-68 102 101 66-122 5-15 121-52-111-107 60 58-107-108-56 121 8z"),
    ("gestion-developpement", "GESTION DÉVELOPPEMENT", "GD", "#57d6c1", "M256 83l145 55v111c0 104-64 159-145 204-81-45-145-100-145-204V138z"),
    ("developpeur", "DÉVELOPPEUR", "DEV", "#60d49c", "M256 87l131 75v151l-131 75-131-75V162z"),
    ("loriste", "LORISTE", "LOR", "#d18bff", "M256 87l131 75v151l-131 75-131-75V162z"),
]


def staff_logo(name: str, label: str, monogram: str, accent: str, outline: str) -> str:
    safe_label = escape(label)
    safe_monogram = escape(monogram)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="title description">
  <title id="title">{safe_label} — Kairox Studio</title>
  <desc id="description">Emblème officiel du rôle {safe_label} chez Kairox Studio.</desc>
  <defs>
    <linearGradient id="badge" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="{accent}" stop-opacity=".2"/>
      <stop offset="1" stop-color="#111820" stop-opacity=".96"/>
    </linearGradient>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <path d="{outline}" fill="none" stroke="{accent}" stroke-width="9" stroke-linejoin="round" opacity=".8"/>
  <path d="M256 112l125 72v144l-125 72-125-72V184z" fill="url(#badge)" stroke="{accent}" stroke-width="3"/>
  <path d="M256 142l99 57v114l-99 57-99-57V199z" fill="none" stroke="{accent}" stroke-opacity=".38" stroke-width="2"/>
  <circle cx="256" cy="256" r="77" fill="#10151c" stroke="{accent}" stroke-opacity=".75" stroke-width="3"/>
  <circle cx="256" cy="256" r="67" fill="none" stroke="{accent}" stroke-opacity=".25" stroke-width="1.5" stroke-dasharray="3 8"/>
  <path d="M256 165v17M256 330v17M165 256h17M330 256h17" stroke="{accent}" stroke-width="5" stroke-linecap="round" filter="url(#glow)"/>
  <text x="256" y="270" text-anchor="middle" fill="#f3f7fc" font-family="Arial,sans-serif" font-size="{46 if len(monogram) < 3 else 37}" font-weight="700" letter-spacing="2">{safe_monogram}</text>
  <path d="M174 394h164" stroke="{accent}" stroke-width="3" stroke-linecap="round" opacity=".75"/>
  <text x="256" y="429" text-anchor="middle" fill="#dbe5f1" font-family="Arial,sans-serif" font-size="16" font-weight="700" letter-spacing="2">{safe_label}</text>
</svg>
'''


def studio_logo() -> str:
    return '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 320" role="img" aria-labelledby="title description">
  <title id="title">Kairox Studio</title>
  <desc id="description">Logo officiel de Kairox Studio, un monogramme K dans un emblème bleu.</desc>
  <defs>
    <linearGradient id="blue" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="#67c1ff"/><stop offset="1" stop-color="#1677d1"/>
    </linearGradient>
    <filter id="shadow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="12"/>
    </filter>
  </defs>
  <circle cx="160" cy="160" r="112" fill="#1687e8" opacity=".22" filter="url(#shadow)"/>
  <path d="M160 35l108 62v126l-108 62-108-62V97z" fill="#101720" stroke="url(#blue)" stroke-width="9" stroke-linejoin="round"/>
  <path d="M160 60l86 50v100l-86 50-86-50V110z" fill="none" stroke="#67c1ff" stroke-opacity=".42" stroke-width="2"/>
  <path d="M135 105v110m0-55 63-55m-63 55 68 55" fill="none" stroke="#f4f8fc" stroke-width="19" stroke-linecap="square" stroke-linejoin="bevel"/>
  <path d="M291 160h52" stroke="#1687e8" stroke-width="3"/>
  <text x="365" y="151" fill="#f4f8fc" font-family="Arial,sans-serif" font-size="66" font-weight="700" letter-spacing="7">KAIROX</text>
  <text x="370" y="207" fill="#86bde9" font-family="Arial,sans-serif" font-size="31" font-weight="500" letter-spacing="13">STUDIO</text>
  <path d="M370 233h360" stroke="#1687e8" stroke-width="2" opacity=".5"/>
</svg>
'''


OUTPUT.mkdir(parents=True, exist_ok=True)
(OUTPUT / "kairox-studio.svg").write_text(studio_logo(), encoding="utf-8")
for slug, label, monogram, accent, outline in ROLES:
    (OUTPUT / f"{slug}.svg").write_text(
        staff_logo(slug, label, monogram, accent, outline),
        encoding="utf-8",
    )
