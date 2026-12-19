"""Financial Intelligence & Calculation Engine for UdyamSakhi.

Pure, deterministic, unit-testable math functions covering:
- Startup Cost Calculator
- Product Pricing Calculator (gross margin on selling price, clear markup note)
- Break-Even Analysis (handling zero/negative contribution margin safely)
- Revenue & Profit Simulator with 3 clearly labeled hypothetical scenarios
  (Conservative, Moderate, Optimistic) and 12-month illustrative trend.

Never guarantees profit or income; always clearly distinguishes startup investment,
operating expenses, revenue, gross profit, and net profit.
"""

from __future__ import annotations

import math
from typing import Any

FINANCIAL_DISCLAIMER = (
    "Illustrative simulation only — figures are hypothetical estimates based on your "
    "inputs, not actual market data or guaranteed income/profits. Validate real supplier "
    "quotes and customer demand before investing."
)


def calculate_startup_cost(
    business_name: str,
    items: list[dict[str, Any]],
) -> dict[str, Any]:
    normalized = []
    total = 0.0
    for item in items:
        amt = max(0.0, float(item.get("amount", 0) or 0))
        total += amt
        normalized.append(
            {
                "key": str(item.get("key", "misc")),
                "label": str(item.get("label", "Expense")),
                "amount": round(amt, 2),
                "note": str(item.get("note", "")),
            }
        )

    total = round(total, 2)
    breakdown = []
    for entry in normalized:
        share = round((entry["amount"] / total) * 100, 1) if total > 0 else 0.0
        breakdown.append({**entry, "share_pct": share})

    largest = (
        max(breakdown, key=lambda x: x["amount"])["label"]
        if breakdown and total > 0
        else "None (₹0 entered)"
    )

    return {
        "business_name": business_name,
        "total_startup_investment": total,
        "largest_cost_category": largest,
        "breakdown": breakdown,
        "assumptions": [
            "Startup investment represents one-time launch capital (separate from monthly operating expenses).",
            "Amounts reflect user-entered estimates and may vary by city, supplier, and batch size.",
            "Keep a small emergency buffer (10–15%) if launching with perishable raw materials.",
        ],
        "disclaimer": FINANCIAL_DISCLAIMER,
    }


def calculate_pricing(
    *,
    business_name: str,
    raw_material_cost: float,
    labour_cost: float,
    packaging_cost: float,
    transportation_cost: float,
    other_expenses: float,
    batch_size: int = 1,
    desired_margin_pct: float = 30.0,
) -> dict[str, Any]:
    batch = max(1, int(batch_size))
    rm = max(0.0, float(raw_material_cost))
    lb = max(0.0, float(labour_cost))
    pk = max(0.0, float(packaging_cost))
    tr = max(0.0, float(transportation_cost))
    ot = max(0.0, float(other_expenses))
    margin = max(0.0, min(90.0, float(desired_margin_pct)))

    total_prod = round(rm + lb + pk + tr + ot, 2)
    unit_cost = round(total_prod / batch, 2)

    # Gross margin on selling price formula: Selling Price = Cost / (1 - Margin%)
    if unit_cost == 0:
        suggested_price = 0.0
        profit_per_sale = 0.0
        achieved_margin_pct = 0.0
        markup_pct = 0.0
    elif margin == 0:
        suggested_price = unit_cost
        profit_per_sale = 0.0
        achieved_margin_pct = 0.0
        markup_pct = 0.0
    else:
        suggested_price = round(unit_cost / (1.0 - margin / 100.0), 2)
        profit_per_sale = round(suggested_price - unit_cost, 2)
        achieved_margin_pct = round((profit_per_sale / suggested_price) * 100, 1)
        markup_pct = round((profit_per_sale / unit_cost) * 100, 1)

    raw_components = [
        ("Raw Materials", rm),
        ("Labour / Time", lb),
        ("Packaging", pk),
        ("Transportation", tr),
        ("Other Expenses", ot),
    ]
    cost_breakdown = [
        {
            "name": label,
            "amount": round(val, 2),
            "share_pct": round((val / total_prod) * 100, 1) if total_prod > 0 else 0.0,
        }
        for label, val in raw_components
        if val > 0
    ]
    if not cost_breakdown:
        cost_breakdown = [{"name": "No costs entered", "amount": 0.0, "share_pct": 0.0}]

    if unit_cost == 0:
        explanation = [
            "Total production cost is ₹0, so the suggested minimum price is ₹0.",
            "Enter at least one cost (raw material, labour, or packaging) to calculate a realistic selling price.",
        ]
    else:
        explanation = [
            f"Step 1 — Total batch cost: ₹{rm:,.2f} + ₹{lb:,.2f} + ₹{pk:,.2f} + ₹{tr:,.2f} + ₹{ot:,.2f} = ₹{total_prod:,.2f}.",
            f"Step 2 — Cost per product: ₹{total_prod:,.2f} ÷ {batch} unit(s) = ₹{unit_cost:,.2f}.",
            (
                f"Step 3 — Suggested price for {margin:.1f}% gross margin: "
                f"₹{unit_cost:,.2f} ÷ (1 − {margin/100:.2f}) = ₹{suggested_price:,.2f} "
                f"(equivalent to {markup_pct:.1f}% markup above cost)."
            ),
            f"Step 4 — Gross profit per sale: ₹{suggested_price:,.2f} − ₹{unit_cost:,.2f} = ₹{profit_per_sale:,.2f}.",
        ]

    return {
        "business_name": business_name,
        "batch_size": batch,
        "total_production_cost": total_prod,
        "cost_per_product": unit_cost,
        "desired_margin_pct": margin,
        "suggested_selling_price": suggested_price,
        "profit_per_sale": profit_per_sale,
        "achieved_margin_pct": achieved_margin_pct,
        "markup_pct": markup_pct,
        "cost_breakdown": cost_breakdown,
        "plain_explanation": explanation,
        "assumptions": [
            "Suggested price uses Gross Margin on Selling Price: Price = Cost ÷ (1 − Margin%).",
            "Profit per sale is BEFORE monthly fixed operating expenses (such as rent, Wi-Fi, or ads).",
            "Local willingness to pay should be tested with 5–10 sample customers before finalizing.",
        ],
        "disclaimer": FINANCIAL_DISCLAIMER,
    }


def calculate_break_even(
    *,
    business_name: str,
    startup_investment: float,
    monthly_fixed_costs: float,
    selling_price: float,
    variable_cost_per_unit: float,
    expected_monthly_units: int = 0,
) -> dict[str, Any]:
    startup = max(0.0, float(startup_investment))
    fixed = max(0.0, float(monthly_fixed_costs))
    price = max(0.0, float(selling_price))
    var_cost = max(0.0, float(variable_cost_per_unit))
    expected_units = max(0, int(expected_monthly_units))

    contribution = round(price - var_cost, 2)
    contribution_margin_pct = round((contribution / price) * 100, 1) if price > 0 else 0.0
    net_at_expected = round(expected_units * contribution - fixed, 2)

    if contribution <= 0:
        # Mathematically impossible to recover fixed costs or startup capital
        max_units_plot = max(20, expected_units * 2 or 50)
        step = max(1, max_units_plot // 6)
        curve = [
            {
                "units": u,
                "revenue": round(u * price, 2),
                "total_cost": round(fixed + u * var_cost, 2),
                "profit": round(u * contribution - fixed, 2),
            }
            for u in range(0, max_units_plot + 1, step)
        ]
        if contribution == 0:
            reason = (
                f"Contribution per unit is ₹0.00 (selling price ₹{price:,.2f} equals variable cost ₹{var_cost:,.2f}). "
                "Break-even cannot be achieved under these assumptions because each sale leaves ₹0 to cover fixed costs or startup investment."
            )
            label = "Not Achievable (Zero Margin)"
        else:
            reason = (
                f"Contribution per unit is negative (−₹{abs(contribution):,.2f}: selling price ₹{price:,.2f} is below variable cost ₹{var_cost:,.2f}). "
                "Break-even cannot be achieved under these assumptions because every additional sale increases your loss. "
                "Raise selling price or reduce per-unit production cost."
            )
            label = "Not Achievable (Loss Per Unit)"

        return {
            "business_name": business_name,
            "startup_investment": startup,
            "monthly_fixed_costs": fixed,
            "selling_price": price,
            "variable_cost_per_unit": var_cost,
            "contribution_per_unit": contribution,
            "contribution_margin_pct": contribution_margin_pct,
            "achievable": False,
            "monthly_break_even_units": None,
            "monthly_break_even_revenue": None,
            "investment_recovery_months": None,
            "investment_recovery_units": None,
            "monthly_net_profit_at_expected": net_at_expected,
            "status_label": label,
            "explanation": reason,
            "curve": curve,
            "assumptions": [
                "Break-even Units = Fixed Costs ÷ (Selling Price − Variable Cost per Unit).",
                "Requires positive contribution margin per unit (Selling Price > Variable Cost).",
                "Variable costs and selling price are assumed constant across unit volumes.",
            ],
            "disclaimer": FINANCIAL_DISCLAIMER,
        }

    # Positive contribution per unit
    monthly_be_units = 0 if fixed == 0 else math.ceil(fixed / contribution)
    monthly_be_revenue = round(monthly_be_units * price, 2)

    # Units required to recover startup investment purely from contribution margin
    raw_recovery_units = 0 if startup == 0 else math.ceil(startup / contribution)

    if startup == 0:
        recovery_months: float | None = 0.0
        recovery_units: int | None = 0
        status_label = "No Startup Debt to Recover"
        explanation = (
            f"Each sale contributes ₹{contribution:,.2f} ({contribution_margin_pct:.1f}%) toward fixed costs. "
            f"You need {monthly_be_units} sale(s)/month ({monthly_be_revenue:,.0f} revenue) to cover monthly operating expenses."
        )
    elif net_at_expected > 0:
        recovery_months = round(startup / net_at_expected, 2)
        recovery_units = math.ceil(recovery_months * expected_units)
        status_label = "Achievable"
        explanation = (
            f"Each sale contributes ₹{contribution:,.2f} ({contribution_margin_pct:.1f}%). "
            f"You need {monthly_be_units} sales/month (₹{monthly_be_revenue:,.0f}) to cover monthly fixed costs of ₹{fixed:,.0f}. "
            f"At {expected_units} sales/month (net profit ₹{net_at_expected:,.0f}/mo), your ₹{startup:,.0f} startup investment "
            f"would recover in roughly {recovery_months:.1f} months (~{recovery_units} cumulative sales)."
        )
    else:
        recovery_months = None
        recovery_units = raw_recovery_units
        status_label = "Needs Higher Monthly Volume"
        explanation = (
            f"Each sale contributes ₹{contribution:,.2f}, so you need {monthly_be_units} sales/month to cover monthly fixed costs "
            f"(₹{fixed:,.0f}). At your current estimate of {expected_units} sales/month, monthly net profit is ₹{net_at_expected:,.0f}, "
            "so startup investment cannot be recovered until monthly sales exceed the break-even volume."
        )

    max_units = max(20, int(max(monthly_be_units * 2, expected_units * 1.4, 24)))
    step = max(1, max_units // 8)
    curve_points = []
    units_seq = list(range(0, max_units + 1, step))
    if monthly_be_units > 0 and monthly_be_units not in units_seq and monthly_be_units <= max_units:
        units_seq.append(monthly_be_units)
        units_seq.sort()

    for u in units_seq:
        curve_points.append(
            {
                "units": u,
                "revenue": round(u * price, 2),
                "total_cost": round(fixed + u * var_cost, 2),
                "profit": round(u * contribution - fixed, 2),
            }
        )

    return {
        "business_name": business_name,
        "startup_investment": startup,
        "monthly_fixed_costs": fixed,
        "selling_price": price,
        "variable_cost_per_unit": var_cost,
        "contribution_per_unit": contribution,
        "contribution_margin_pct": contribution_margin_pct,
        "achievable": True,
        "monthly_break_even_units": monthly_be_units,
        "monthly_break_even_revenue": monthly_be_revenue,
        "investment_recovery_months": recovery_months,
        "investment_recovery_units": recovery_units,
        "monthly_net_profit_at_expected": net_at_expected,
        "status_label": status_label,
        "explanation": explanation,
        "curve": curve_points,
        "assumptions": [
            "Monthly Break-Even Units = Fixed Operating Costs ÷ Contribution per Unit.",
            "Startup Investment Recovery assumes constant monthly net profit after covering operating expenses.",
            "Does not account for taxes, seasonal dips, credit delays, or loan interest.",
        ],
        "disclaimer": FINANCIAL_DISCLAIMER,
    }


def _build_scenario(
    name: str,
    label: str,
    orders: int,
    price: float,
    unit_cost: float,
    fixed_expenses: float,
) -> dict[str, Any]:
    orders = max(0, int(round(orders)))
    price = max(0.0, round(price, 2))
    unit_cost = max(0.0, round(unit_cost, 2))
    fixed_expenses = max(0.0, round(fixed_expenses, 2))

    revenue = round(orders * price, 2)
    variable_exp = round(orders * unit_cost, 2)
    gross_profit = round(revenue - variable_exp, 2)
    total_exp = round(variable_exp + fixed_expenses, 2)
    net_profit = round(gross_profit - fixed_expenses, 2)
    net_margin = round((net_profit / revenue) * 100, 1) if revenue > 0 else 0.0

    contrib = price - unit_cost
    be_units = None if contrib <= 0 else (0 if fixed_expenses == 0 else math.ceil(fixed_expenses / contrib))

    return {
        "name": name,
        "label": label,
        "orders": orders,
        "selling_price": price,
        "unit_cost": unit_cost,
        "monthly_revenue": revenue,
        "variable_expenses": variable_exp,
        "operating_expenses": fixed_expenses,
        "total_expenses": total_exp,
        "gross_profit": gross_profit,
        "net_profit": net_profit,
        "net_margin_pct": net_margin,
        "break_even_units": be_units,
    }


def simulate_business_finance(
    *,
    business_name: str,
    startup_investment: float,
    expected_orders: int,
    selling_price: float,
    production_cost_per_unit: float,
    monthly_operating_expenses: float,
) -> dict[str, Any]:
    startup = max(0.0, float(startup_investment))
    orders = max(0, int(expected_orders))
    price = max(0.0, float(selling_price))
    unit_cost = max(0.0, float(production_cost_per_unit))
    op_exp = max(0.0, float(monthly_operating_expenses))

    revenue = round(orders * price, 2)
    variable_exp = round(orders * unit_cost, 2)
    gross_profit = round(revenue - variable_exp, 2)
    total_expenses = round(variable_exp + op_exp, 2)
    net_profit = round(gross_profit - op_exp, 2)

    gross_margin_pct = round((gross_profit / revenue) * 100, 1) if revenue > 0 else 0.0
    net_margin_pct = round((net_profit / revenue) * 100, 1) if revenue > 0 else 0.0

    scenarios = [
        _build_scenario(
            "Conservative",
            "Hypothetical (-30% orders, -5% price, +5% material cost)",
            orders * 0.70,
            price * 0.95,
            unit_cost * 1.05,
            op_exp,
        ),
        _build_scenario(
            "Moderate",
            "Hypothetical (Your baseline inputs)",
            orders,
            price,
            unit_cost,
            op_exp,
        ),
        _build_scenario(
            "Optimistic",
            "Hypothetical (+30% orders, +5% price, -3% bulk cost)",
            orders * 1.30,
            price * 1.05,
            unit_cost * 0.97,
            op_exp,
        ),
    ]

    monthly_projection = []
    cumulative = -startup
    for m in range(1, 13):
        ramp = min(1.18, 0.65 + (m - 1) * 0.048)
        m_orders = max(0, round(orders * ramp))
        m_rev = round(m_orders * price, 2)
        m_var = round(m_orders * unit_cost, 2)
        m_gross = round(m_rev - m_var, 2)
        m_total_exp = round(m_var + op_exp, 2)
        m_net = round(m_gross - op_exp, 2)
        cumulative = round(cumulative + m_net, 2)
        monthly_projection.append(
            {
                "month": f"M{m}",
                "orders": m_orders,
                "revenue": m_rev,
                "total_expenses": m_total_exp,
                "gross_profit": m_gross,
                "net_profit": m_net,
                "cumulative_cashflow": cumulative,
            }
        )

    break_even = calculate_break_even(
        business_name=business_name,
        startup_investment=startup,
        monthly_fixed_costs=op_exp,
        selling_price=price,
        variable_cost_per_unit=unit_cost,
        expected_monthly_units=orders,
    )

    return {
        "business_name": business_name,
        "startup_investment": startup,
        "operating_expenses": op_exp,
        "variable_expenses": variable_exp,
        "total_monthly_expenses": total_expenses,
        "monthly_revenue": revenue,
        "gross_profit": gross_profit,
        "net_profit": net_profit,
        "gross_margin_pct": gross_margin_pct,
        "net_margin_pct": net_margin_pct,
        "is_profitable": net_profit > 0,
        "scenarios": scenarios,
        "monthly_projection": monthly_projection,
        "break_even": break_even,
        "assumptions": [
            "Revenue = Expected Orders × Selling Price.",
            "Gross Profit = Revenue − (Expected Orders × Production Cost per Unit).",
            "Net Profit = Gross Profit − Monthly Operating Expenses (excluding one-time startup investment).",
            "Conservative & Optimistic scenarios are purely hypothetical stress-tests, not market forecasts.",
        ],
        "disclaimer": FINANCIAL_DISCLAIMER,
    }
