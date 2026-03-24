from __future__ import annotations

from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile


BASE_DIR = Path(__file__).resolve().parent
OUTPUT_PATH = BASE_DIR / "calculateur_budget_immobilier.xlsx"


def col_to_num(col: str) -> int:
    total = 0
    for char in col:
        total = total * 26 + (ord(char.upper()) - 64)
    return total


def make_cell(ref: str, value: str | int | float | None = None, *, kind: str = "str", formula: str | None = None) -> str:
    if value is None and formula is None:
        return ""
    if formula is not None and kind == "str":
        return f'<c r="{ref}"><f>{escape(formula)}</f></c>'
    if formula is not None and kind == "n":
        return f'<c r="{ref}"><f>{escape(formula)}</f></c>'
    if kind == "n":
        return f'<c r="{ref}"><v>{value}</v></c>'
    return f'<c r="{ref}" t="inlineStr"><is><t>{escape(str(value))}</t></is></c>'


def make_row(row_num: int, cells: dict[str, tuple[str | int | float | None, str, str | None]]) -> str:
    rendered = []
    for ref, (value, kind, formula) in sorted(cells.items(), key=lambda item: col_to_num("".join(filter(str.isalpha, item[0])))):
        cell_xml = make_cell(ref, value, kind=kind, formula=formula)
        if cell_xml:
            rendered.append(cell_xml)
    return f'<row r="{row_num}">{"".join(rendered)}</row>'


def sheet_xml(rows: list[str], widths: list[tuple[str, float]]) -> str:
    cols = "".join(
        f'<col min="{col_to_num(start)}" max="{col_to_num(end)}" width="{width}" customWidth="1"/>'
        for start, end, width in ((w[0], w[0], w[1]) if len(w) == 2 else w for w in widths)
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        f"<cols>{cols}</cols>"
        f"<sheetData>{''.join(rows)}</sheetData>"
        "</worksheet>"
    )


def build_inputs_sheet() -> str:
    rows = [
        make_row(1, {
            "A1": ("Calculateur budget et projections immobilieres", "str", None),
        }),
        make_row(2, {
            "A2": ("Budget hebdomadaire et hypotheses principales", "str", None),
        }),
        make_row(3, {
            "A3": ("Revenu hebdo Jo", "str", None),
            "B3": (0, "n", None),
            "C3": ("$ / semaine", "str", None),
        }),
        make_row(4, {
            "A4": ("Revenu hebdo Vane", "str", None),
            "B4": (0, "n", None),
            "C4": ("$ / semaine", "str", None),
        }),
        make_row(5, {
            "A5": ("Auto 1", "str", None),
            "B5": (0, "n", None),
            "C5": ("$ / semaine", "str", None),
        }),
        make_row(6, {
            "A6": ("Auto 2", "str", None),
            "B6": (0, "n", None),
            "C6": ("$ / semaine", "str", None),
        }),
        make_row(7, {
            "A7": ("Hypotheque maison", "str", None),
            "B7": (0, "n", None),
            "C7": ("$ / semaine", "str", None),
        }),
        make_row(8, {
            "A8": ("Taxes municipales maison", "str", None),
            "B8": (0, "n", None),
            "C8": ("$ / semaine", "str", None),
        }),
        make_row(9, {
            "A9": ("Hydro maison", "str", None),
            "B9": (0, "n", None),
            "C9": ("$ / semaine", "str", None),
        }),
        make_row(10, {
            "A10": ("Assurance maison", "str", None),
            "B10": (0, "n", None),
            "C10": ("$ / semaine", "str", None),
        }),
        make_row(11, {
            "A11": ("Internet", "str", None),
            "B11": (0, "n", None),
            "C11": ("$ / semaine", "str", None),
        }),
        make_row(12, {
            "A12": ("Systeme d'alarme", "str", None),
            "B12": (0, "n", None),
            "C12": ("$ / semaine", "str", None),
        }),
        make_row(13, {
            "A13": ("Hypotheque chalet", "str", None),
            "B13": (0, "n", None),
            "C13": ("$ / semaine", "str", None),
        }),
        make_row(14, {
            "A14": ("Taxes municipales chalet", "str", None),
            "B14": (0, "n", None),
            "C14": ("$ / semaine", "str", None),
        }),
        make_row(15, {
            "A15": ("Hydro chalet", "str", None),
            "B15": (0, "n", None),
            "C15": ("$ / semaine", "str", None),
        }),
        make_row(16, {
            "A16": ("Assurance chalet", "str", None),
            "B16": (0, "n", None),
            "C16": ("$ / semaine", "str", None),
        }),
        make_row(17, {
            "A17": ("Cellulaire", "str", None),
            "B17": (0, "n", None),
            "C17": ("$ / semaine", "str", None),
        }),
        make_row(18, {
            "A18": ("Assurance auto", "str", None),
            "B18": (0, "n", None),
            "C18": ("$ / semaine", "str", None),
        }),
        make_row(19, {
            "A19": ("Pret personnel", "str", None),
            "B19": (0, "n", None),
            "C19": ("$ / semaine", "str", None),
        }),
        make_row(20, {
            "A20": ("Marge de credit", "str", None),
            "B20": (0, "n", None),
            "C20": ("$ / semaine", "str", None),
        }),
        make_row(21, {
            "A21": ("Carte de credit", "str", None),
            "B21": (0, "n", None),
            "C21": ("$ / semaine", "str", None),
        }),
        make_row(23, {
            "A23": ("Resume mensuel automatique du budget", "str", None),
        }),
        make_row(24, {
            "A24": ("Revenu mensuel du menage", "str", None),
            "B24": (None, "n", "(B3+B4)*52/12"),
        }),
        make_row(25, {
            "A25": ("Depenses mensuelles du menage", "str", None),
            "B25": (None, "n", "SUM(B5:B21)*52/12"),
        }),
        make_row(26, {
            "A26": ("Paiements mensuels autres dettes", "str", None),
            "B26": (0, "n", None),
            "C26": ("$ / mois", "str", None),
        }),
        make_row(28, {
            "A28": ("Hypotheses immobilieres", "str", None),
        }),
        make_row(29, {
            "A29": ("Valeur actuelle de l'immeuble source", "str", None),
            "B29": (0, "n", None),
            "C29": ("$ avant refinancement / retrait", "str", None),
        }),
        make_row(30, {
            "A30": ("Solde hypothecaire actuel", "str", None),
            "B30": (0, "n", None),
            "C30": ("$ restant a payer", "str", None),
        }),
        make_row(31, {
            "A31": ("Croissance annuelle de valeur - immeuble source", "str", None),
            "B31": (0.03, "n", None),
            "C31": ("Entrer un decimal, ex. 0.03 = 3%", "str", None),
        }),
        make_row(32, {
            "A32": ("Remboursement annuel estime du capital - immeuble source", "str", None),
            "B32": (0, "n", None),
            "C32": ("$ par an, facultatif", "str", None),
        }),
        make_row(33, {
            "A33": ("Mise de fonds provenant de l'equite de l'immeuble source", "str", None),
            "B33": (0, "n", None),
            "C33": ("$ retire de l'immeuble source", "str", None),
        }),
        make_row(34, {
            "A34": ("Annees avant l'achat du prochain immeuble", "str", None),
            "B34": (2, "n", None),
            "C34": ("Ex. 2", "str", None),
        }),
        make_row(35, {
            "A35": ("Epargne mensuelle dediee a la mise de fonds", "str", None),
            "B35": (0, "n", None),
            "C35": ("$ / mois", "str", None),
        }),
        make_row(36, {
            "A36": ("Rendement annuel de l'epargne", "str", None),
            "B36": (0.02, "n", None),
            "C36": ("Decimal, ex. 0.02 = 2%", "str", None),
        }),
        make_row(37, {
            "A37": ("Prix d'achat vise - nouvel immeuble", "str", None),
            "B37": (0, "n", None),
            "C37": ("$ prix cible", "str", None),
        }),
        make_row(38, {
            "A38": ("Mise de fonds requise pour le nouvel immeuble", "str", None),
            "B38": (0, "n", None),
            "C38": ("$ mise minimale ou souhaitee", "str", None),
        }),
        make_row(39, {
            "A39": ("Croissance annuelle de valeur - nouvel immeuble", "str", None),
            "B39": (0.03, "n", None),
            "C39": ("Decimal", "str", None),
        }),
        make_row(40, {
            "A40": ("Remboursement annuel estime du capital - nouvel immeuble", "str", None),
            "B40": (0, "n", None),
            "C40": ("$ par an, facultatif", "str", None),
        }),
        make_row(41, {
            "A41": ("Indicateurs automatiques", "str", None),
        }),
        make_row(42, {
            "A42": ("Equite actuelle brute", "str", None),
            "B42": (None, "n", "B29-B30"),
        }),
        make_row(43, {
            "A43": ("Epargne projetee a la date d'achat", "str", None),
            "B43": (None, "n", 'IF(B34<=0,0,FV(B36/12,B34*12,-B35,0,0))'),
        }),
        make_row(44, {
            "A44": ("Mise de fonds totale disponible a l'achat", "str", None),
            "B44": (None, "n", "B33+B43"),
        }),
        make_row(45, {
            "A45": ("Ecart de mise de fonds", "str", None),
            "B45": (None, "n", "B44-B38"),
            "C45": ("Positif = surplus, negatif = manque", "str", None),
        }),
        make_row(46, {
            "A46": ("Achat faisable selon la mise de fonds", "str", None),
            "B46": (None, "str", 'IF(B44>=B38,"Oui","Non")'),
        }),
        make_row(47, {
            "A47": ("Equite nette residuelle immediate apres retrait", "str", None),
            "B47": (None, "n", "B42-B33"),
        }),
        make_row(48, {
            "A48": ("Marge budget mensuelle", "str", None),
            "B48": (None, "n", "B24-B25-B26"),
        }),
    ]
    return sheet_xml(rows, [("A", 52), ("B", 18), ("C", 34)])


def build_dashboard_sheet() -> str:
    rows = [
        make_row(1, {"A1": ("Resume rapide", "str", None)}),
        make_row(3, {
            "A3": ("Achat vise dans", "str", None),
            "B3": (None, "n", "Inputs!B34"),
            "C3": ("ans", "str", None),
        }),
        make_row(4, {
            "A4": ("Mise de fonds requise", "str", None),
            "B4": (None, "n", "Inputs!B38"),
        }),
        make_row(5, {
            "A5": ("Disponible via equite", "str", None),
            "B5": (None, "n", "Inputs!B33"),
        }),
        make_row(6, {
            "A6": ("Disponible via epargne", "str", None),
            "B6": (None, "n", "Inputs!B43"),
        }),
        make_row(7, {
            "A7": ("Total disponible", "str", None),
            "B7": (None, "n", "Inputs!B44"),
        }),
        make_row(8, {
            "A8": ("Statut", "str", None),
            "B8": (None, "str", 'IF(Inputs!B44>=Inputs!B38,"Tu auras assez de mise de fonds","Il manquera de la mise de fonds")'),
        }),
        make_row(9, {
            "A9": ("Surplus / manque", "str", None),
            "B9": (None, "n", "Inputs!B45"),
        }),
        make_row(11, {
            "A11": ("Provenance de la mise de fonds", "str", None),
        }),
        make_row(12, {
            "A12": ("Part equite immeuble source", "str", None),
            "B12": (None, "n", "IF(Inputs!B44=0,0,Inputs!B33/Inputs!B44)"),
        }),
        make_row(13, {
            "A13": ("Part epargne", "str", None),
            "B13": (None, "n", "IF(Inputs!B44=0,0,Inputs!B43/Inputs!B44)"),
        }),
        make_row(15, {
            "A15": ("Equite actuelle brute immeuble source", "str", None),
            "B15": (None, "n", "Inputs!B42"),
        }),
        make_row(16, {
            "A16": ("Equite retiree pour mise de fonds", "str", None),
            "B16": (None, "n", "Inputs!B33"),
        }),
        make_row(17, {
            "A17": ("Equite nette residuelle apres retrait", "str", None),
            "B17": (None, "n", "Inputs!B47"),
        }),
        make_row(19, {
            "A19": ("Marge budget mensuelle", "str", None),
            "B19": (None, "n", "Inputs!B48"),
        }),
    ]
    return sheet_xml(rows, [("A", 44), ("B", 18), ("C", 16)])


def build_projection_sheet() -> str:
    rows = [
        make_row(1, {
            "A1": ("Horizon (ans)", "str", None),
            "B1": ("Valeur proj. immeuble source", "str", None),
            "C1": ("Hypotheque proj. source", "str", None),
            "D1": ("Equite brute source", "str", None),
            "E1": ("Retrait mise de fonds applique", "str", None),
            "F1": ("Equite nette reelle source", "str", None),
            "G1": ("Epargne proj.", "str", None),
            "H1": ("Valeur proj. nouvel immeuble", "str", None),
            "I1": ("Hypotheque proj. nouvel immeuble", "str", None),
            "J1": ("Equite nouvel immeuble", "str", None),
            "K1": ("Valeur nette immobiliere totale", "str", None),
        }),
    ]

    horizons = [(2, 1), (3, 5), (4, 10)]
    for row_num, years in horizons:
        y = str(years)
        rows.append(make_row(row_num, {
            f"A{row_num}": (years, "n", None),
            f"B{row_num}": (None, "n", f"Inputs!B29*(1+Inputs!B31)^{y}"),
            f"C{row_num}": (None, "n", f"MAX(0,Inputs!B30-Inputs!B32*{y})"),
            f"D{row_num}": (None, "n", f"B{row_num}-C{row_num}"),
            f"E{row_num}": (None, "n", f'IF({y}>=Inputs!B34,Inputs!B33,0)'),
            f"F{row_num}": (None, "n", f"D{row_num}-E{row_num}"),
            f"G{row_num}": (None, "n", f'IF({y}<=0,0,FV(Inputs!B36/12,{y}*12,-Inputs!B35,0,0))'),
            f"H{row_num}": (None, "n", f'IF({y}<Inputs!B34,0,Inputs!B37*(1+Inputs!B39)^({y}-Inputs!B34))'),
            f"I{row_num}": (None, "n", f'IF({y}<Inputs!B34,0,MAX(0,(Inputs!B37-Inputs!B44)-Inputs!B40*({y}-Inputs!B34)))'),
            f"J{row_num}": (None, "n", f'IF({y}<Inputs!B34,0,H{row_num}-I{row_num})'),
            f"K{row_num}": (None, "n", f"F{row_num}+J{row_num}"),
        }))
    return sheet_xml(rows, [("A", 13), ("B", 24), ("C", 22), ("D", 18), ("E", 23), ("F", 22), ("G", 16), ("H", 24), ("I", 24), ("J", 18), ("K", 26)])


def build_rentabilite_sheet() -> str:
    rows = [
        make_row(1, {
            "A1": ("Analyse de rentabilite et valeur d'immeuble", "str", None),
        }),
        make_row(3, {
            "A3": ("Revenus et depenses annuels", "str", None),
        }),
        make_row(4, {
            "A4": ("Revenus locatifs bruts annuels", "str", None),
            "B4": (0, "n", None),
        }),
        make_row(5, {
            "A5": ("Autres revenus annuels", "str", None),
            "B5": (0, "n", None),
        }),
        make_row(6, {
            "A6": ("Taux de vacances / pertes", "str", None),
            "B6": (0.03, "n", None),
            "C6": ("Decimal, ex. 0.03 = 3%", "str", None),
        }),
        make_row(7, {
            "A7": ("Taxes municipales + scolaires", "str", None),
            "B7": (0, "n", None),
        }),
        make_row(8, {
            "A8": ("Assurances", "str", None),
            "B8": (0, "n", None),
        }),
        make_row(9, {
            "A9": ("Entretien / reparations", "str", None),
            "B9": (0, "n", None),
        }),
        make_row(10, {
            "A10": ("Gestion", "str", None),
            "B10": (0, "n", None),
        }),
        make_row(11, {
            "A11": ("Electricite / chauffage payes par proprio", "str", None),
            "B11": (0, "n", None),
        }),
        make_row(12, {
            "A12": ("Autres depenses d'exploitation", "str", None),
            "B12": (0, "n", None),
        }),
        make_row(13, {
            "A13": ("Paiements hypothecaires annuels", "str", None),
            "B13": (0, "n", None),
            "C13": ("Pour cashflow, pas pour la valeur cap rate", "str", None),
        }),
        make_row(15, {
            "A15": ("Valeur selon approche revenu (approx. type preteur)", "str", None),
        }),
        make_row(16, {
            "A16": ("Taux de capitalisation / taux global", "str", None),
            "B16": (0.055, "n", None),
            "C16": ("Decimal, ex. 0.055 = 5.5%", "str", None),
        }),
        make_row(17, {
            "A17": ("Multiplicateur revenu brut (optionnel)", "str", None),
            "B17": (0, "n", None),
            "C17": ("Laisser 0 si inutilise", "str", None),
        }),
        make_row(19, {
            "A19": ("Calculs automatiques", "str", None),
        }),
        make_row(20, {
            "A20": ("Revenu brut effectif", "str", None),
            "B20": (None, "n", "(B4+B5)*(1-B6)"),
        }),
        make_row(21, {
            "A21": ("Depenses d'exploitation totales", "str", None),
            "B21": (None, "n", "SUM(B7:B12)"),
        }),
        make_row(22, {
            "A22": ("Revenu net d'exploitation (RNO / NOI)", "str", None),
            "B22": (None, "n", "B20-B21"),
        }),
        make_row(23, {
            "A23": ("Cashflow annuel avant impot", "str", None),
            "B23": (None, "n", "B22-B13"),
        }),
        make_row(24, {
            "A24": ("Rentable selon cashflow", "str", None),
            "B24": (None, "str", 'IF(B23>=0,"Oui","Non")'),
        }),
        make_row(25, {
            "A25": ("Rendement net sur valeur actuelle source", "str", None),
            "B25": (None, "n", 'IF(Inputs!B29=0,0,B22/Inputs!B29)'),
        }),
        make_row(26, {
            "A26": ("Valeur estimee par capitalisation", "str", None),
            "B26": (None, "n", 'IF(B16=0,0,B22/B16)'),
        }),
        make_row(27, {
            "A27": ("Valeur estimee par multiplicateur revenu brut", "str", None),
            "B27": (None, "n", 'IF(B17=0,0,(B4+B5)*B17)'),
        }),
        make_row(28, {
            "A28": ("Valeur retenue pour analyse", "str", None),
            "B28": (None, "n", 'IF(B27=0,B26,AVERAGE(B26,B27))'),
            "C28": ("Moyenne si les 2 methodes sont utilisees", "str", None),
        }),
        make_row(29, {
            "A29": ("Ecart vs valeur actuelle entree dans Inputs", "str", None),
            "B29": (None, "n", "B28-Inputs!B29"),
        }),
    ]
    return sheet_xml(rows, [("A", 46), ("B", 18), ("C", 34)])


def build_workbook_xml() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        '<sheets>'
        '<sheet name="Inputs" sheetId="1" r:id="rId1"/>'
        '<sheet name="Dashboard" sheetId="2" r:id="rId2"/>'
        '<sheet name="Projection" sheetId="3" r:id="rId3"/>'
        '<sheet name="Rentabilite" sheetId="4" r:id="rId4"/>'
        '</sheets>'
        '</workbook>'
    )


def build_content_types() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        '<Override PartName="/xl/worksheets/sheet1.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '<Override PartName="/xl/worksheets/sheet2.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '<Override PartName="/xl/worksheets/sheet3.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '<Override PartName="/xl/worksheets/sheet4.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '</Types>'
    )


def build_root_rels() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" '
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" '
        'Target="xl/workbook.xml"/>'
        '</Relationships>'
    )


def build_workbook_rels() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" '
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
        'Target="worksheets/sheet1.xml"/>'
        '<Relationship Id="rId2" '
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
        'Target="worksheets/sheet2.xml"/>'
        '<Relationship Id="rId3" '
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
        'Target="worksheets/sheet3.xml"/>'
        '<Relationship Id="rId4" '
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
        'Target="worksheets/sheet4.xml"/>'
        '</Relationships>'
    )


def main() -> None:
    with ZipFile(OUTPUT_PATH, "w", compression=ZIP_DEFLATED) as workbook:
        workbook.writestr("[Content_Types].xml", build_content_types())
        workbook.writestr("_rels/.rels", build_root_rels())
        workbook.writestr("xl/workbook.xml", build_workbook_xml())
        workbook.writestr("xl/_rels/workbook.xml.rels", build_workbook_rels())
        workbook.writestr("xl/worksheets/sheet1.xml", build_inputs_sheet())
        workbook.writestr("xl/worksheets/sheet2.xml", build_dashboard_sheet())
        workbook.writestr("xl/worksheets/sheet3.xml", build_projection_sheet())
        workbook.writestr("xl/worksheets/sheet4.xml", build_rentabilite_sheet())


if __name__ == "__main__":
    main()
