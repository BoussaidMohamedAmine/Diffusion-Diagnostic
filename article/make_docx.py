"""Produit la version Word de l'article via pandoc (pypandoc_binary).

Pandoc ne développe ni \\resizebox ni \\input : on construit d'abord une copie
« aplatie » de article.tex (tables insérées en ligne), puis on convertit.
Usage : python make_docx.py [nom_sortie.docx]
"""
import re
import sys
from pathlib import Path

import pypandoc

here = Path(__file__).parent
out = sys.argv[1] if len(sys.argv) > 1 else "SDIA2026_IND-3_NomDuGroupe_article.docx"
tex = (here / "article.tex").read_text(encoding="utf-8")


def inline_input(m):
    return (here / (m.group(1) if m.group(1).endswith(".tex") else m.group(1) + ".tex")).read_text(encoding="utf-8")


tex = re.sub(r"\\resizebox\{[^}]*\}\{!\}\{\\input\{([^}]+)\}\}", inline_input, tex)
tex = re.sub(r"\\input\{([^}]+)\}", inline_input, tex)
tex = re.sub(r"\\resizebox\{[^}]*\}\{!\}\{(\\begin\{tabular\}.*?\\end\{tabular\})\}", r"\1", tex, flags=re.S)
# Bloc auteurs IEEE -> forme simple lisible par pandoc
tex = re.sub(r"\\author\{.*?\n\}\n", lambda m: "\\author{" + " \\and ".join(
    f"{n} (ENSET Mohammedia, Université Hassan II)" for n in re.findall(r"\\IEEEauthorblockN\{([^}]*)\}", m.group(0))) + "}\n",
    tex, count=1, flags=re.S)
tex = tex.replace("\\RQ{1}", "\\textbf{RQ1}").replace("\\RQ{2}", "\\textbf{RQ2}")
tex = tex.replace("\\og ", "« ").replace("\\fg{}", " »")
flat = here / "_article_pandoc.tex"
flat.write_text(tex, encoding="utf-8")

pypandoc.convert_file(
    str(flat), "docx", outputfile=str(here / out),
    extra_args=["--citeproc", "--bibliography=references.bib", "--number-sections",
                "--resource-path=.;../figures", "--metadata=lang:fr-FR",
                "--metadata=link-citations:true", "--csl=ieee.csl"],
    cworkdir=str(here),
)
flat.unlink()
print("OK", out)
