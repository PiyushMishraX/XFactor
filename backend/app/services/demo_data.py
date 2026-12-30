"""Deterministic demo-data fallback for the Step 8 dashboard.

The control-tower dashboard normally reads real persisted state: the recorded
workflow history, the seeded shipment master data and the SAP connector's
inventory view. When the database is unreachable — for example on a demo machine
with no network route to the managed PostgreSQL instance — every database-backed
dashboard endpoint would otherwise return ``503`` and the whole UI would be
unusable.

This module supplies a small, **fixed and deterministic** dataset that has
exactly the same JSON shape as the real recorded state, so the frontend renders
every screen. It is presentation-only:

* it is never written to the database and never drives a decision;
* it is fully deterministic (no clock, no randomness), so screenshots and tests
  are stable;
* every payload carries ``demo=True`` and a ``[DEMO]`` source line so it can
  never be mistaken for real recorded state.

The inventory view is *not* served from here: ``/dashboard/inventory`` already
works without the database through the simulated SAP connector.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional

#: Provenance line attached to every fallback payload.
DEMO_LABEL = "[DEMO] Deterministic sample data — database unavailable"

#: Frozen timestamps keep the demo dataset reproducible.
_CREATED_AT = "2026-12-18T09:14:00+00:00"
_UPDATED_AT = "2026-12-18T09:41:00+00:00"


# ---------------------------------------------------------------------------
# Supplier / shipment master data
# ---------------------------------------------------------------------------

_SUPPLIERS: Dict[str, Dict[str, Any]] = {
    "SUP-001": {
        "id": "SUP-001",
        "name": "Aurora Components GmbH",
        "country": "Germany",
        "category": "Electronics",
        "risk_tier": "Low",
    },
    "SUP-002": {
        "id": "SUP-002",
        "name": "Nanyang Precision Co.",
        "country": "China",
        "category": "Electronics",
        "risk_tier": "Moderate",
    },
    "SUP-003": {
        "id": "SUP-003",
        "name": "Deccan Textiles Ltd.",
        "country": "India",
        "category": "Apparel",
        "risk_tier": "High",
    },
    "SUP-004": {
        "id": "SUP-004",
        "name": "Rhine Auto Parts AG",
        "country": "Germany",
        "category": "Automotive",
        "risk_tier": "Low",
    },
    "SUP-005": {
        "id": "SUP-005",
        "name": "Gulf Petrochem FZE",
        "country": "United Arab Emirates",
        "category": "Chemicals",
        "risk_tier": "Moderate",
    },
}

_SHIPMENTS: List[Dict[str, Any]] = [
    {
        "id": "SHP-1001",
        "origin": "Shanghai",
        "destination": "Rotterdam",
        "route": "Shanghai → Suez → Rotterdam",
        "transport_mode": "Sea",
        "carrier": "Maersk",
        "status": "in_transit",
        "cargo": "Lithium battery cells",
        "value_usd": 1_840_000.0,
        "supplier_id": "SUP-002",
    },
    {
        "id": "SHP-1002",
        "origin": "Shanghai",
        "destination": "Hamburg",
        "route": "Shanghai → Suez → Hamburg",
        "transport_mode": "Sea",
        "carrier": "MSC",
        "status": "in_transit",
        "cargo": "Consumer electronics",
        "value_usd": 960_000.0,
        "supplier_id": "SUP-002",
    },
    {
        "id": "SHP-1003",
        "origin": "Mumbai",
        "destination": "Rotterdam",
        "route": "Mumbai → Suez → Rotterdam",
        "transport_mode": "Sea",
        "carrier": "Hapag-Lloyd",
        "status": "delayed",
        "cargo": "Woven garments",
        "value_usd": 310_000.0,
        "supplier_id": "SUP-003",
    },
    {
        "id": "SHP-1004",
        "origin": "Hamburg",
        "destination": "Singapore",
        "route": "Hamburg → Suez → Singapore",
        "transport_mode": "Sea",
        "carrier": "CMA CGM",
        "status": "in_transit",
        "cargo": "Gearbox assemblies",
        "value_usd": 540_000.0,
        "supplier_id": "SUP-004",
    },
    {
        "id": "SHP-1005",
        "origin": "Jebel Ali",
        "destination": "Rotterdam",
        "route": "Jebel Ali → Suez → Rotterdam",
        "transport_mode": "Sea",
        "carrier": "Maersk",
        "status": "in_transit",
        "cargo": "Polymer resins",
        "value_usd": 275_000.0,
        "supplier_id": "SUP-005",
    },
    {
        "id": "SHP-1006",
        "origin": "Ningbo",
        "destination": "Antwerp",
        "route": "Ningbo → Suez → Antwerp",
        "transport_mode": "Sea",
        "carrier": "COSCO",
        "status": "delayed",
        "cargo": "Inverter modules",
        "value_usd": 720_000.0,
        "supplier_id": "SUP-002",
    },
    {
        "id": "SHP-1007",
        "origin": "Tuticorin",
        "destination": "Genoa",
        "route": "Tuticorin → Suez → Genoa",
        "transport_mode": "Sea",
        "carrier": "ONE",
        "status": "in_transit",
        "cargo": "Cotton yarn",
        "value_usd": 165_000.0,
        "supplier_id": "SUP-003",
    },
    {
        "id": "SHP-1008",
        "origin": "Stuttgart",
        "destination": "Shenzhen",
        "route": "Stuttgart → Suez → Shenzhen",
        "transport_mode": "Sea",
        "carrier": "Evergreen",
        "status": "scheduled",
        "cargo": "Servo drives",
        "value_usd": 430_000.0,
        "supplier_id": "SUP-004",
    },
]


def demo_shipments() -> List[Dict[str, Any]]:
    """The demo shipment master, each row with its supplier attached."""
    return [
        {**row, "supplier": dict(_SUPPLIERS[row["supplier_id"]])}
        for row in _SHIPMENTS
    ]


# ---------------------------------------------------------------------------
# Workflow states
# ---------------------------------------------------------------------------

def _ancillary_runs() -> List[Dict[str, Any]]:
    """Two extra runs so the lists, filters and status mix are meaningful."""
    return [
        {
            "thread_id": "EV-DEMO-WX-4402",
            "event_id": "EV-DEMO-WX-4402",
            "disruption_type": "Severe Weather",
            "severity": "Moderate",
            "location": "North Sea",
            "origin": "Hamburg",
            "destination": "Singapore",
            "status": "completed",
            "awaiting_approval": False,
            "risk_score": 54,
            "recommended_scenario_id": "SCN-WX-2",
            "headline": "North Sea storm: reroute via Mediterranean corridor",
            "summary": (
                "A Force-9 storm closed the northern approach for 72 hours. The "
                "Mediterranean corridor restores schedule with a bounded cost increase "
                "and stays inside the delegated spend limit."
            ),
            "execution_count": 5,
            "error_count": 0,
            "created_at": _CREATED_AT,
            "updated_at": _UPDATED_AT,
        },
        {
            "thread_id": "EV-DEMO-TF-7781",
            "event_id": "EV-DEMO-TF-7781",
            "disruption_type": "Tariff Change",
            "severity": "High",
            "location": "EU customs border",
            "origin": "Ningbo",
            "destination": "Antwerp",
            "status": "no_compliant_recovery",
            "awaiting_approval": False,
            "risk_score": 71,
            "recommended_scenario_id": None,
            "headline": "Tariff change leaves no compliant recovery",
            "summary": (
                "Every candidate route touches a restricted-country transit point or "
                "breaches the spend cap, so the deterministic audit rejected all of them."
            ),
            "execution_count": 5,
            "error_count": 1,
            "created_at": _CREATED_AT,
            "updated_at": _UPDATED_AT,
        },
    ]


def _red_sea_summary() -> Dict[str, Any]:
    return {
        "thread_id": "EV-DEMO-REDSEA-001",
        "event_id": "EV-DEMO-REDSEA-001",
        "disruption_type": "Maritime Security Threat",
        "severity": "High",
        "location": "Bab-el-Mandeb, Red Sea",
        "origin": "Shanghai",
        "destination": "Rotterdam",
        "status": "awaiting_approval",
        "awaiting_approval": True,
        "risk_score": 78,
        "recommended_scenario_id": "SCN-RS-1",
        "headline": "Red Sea security threat: reroute via Cape of Good Hope",
        "summary": (
            "Armed-incident reports on the Bab-el-Mandeb transit push the recommended "
            "recovery to the Cape of Good Hope routing. It is compliant and within "
            "budget, and needs a named human sign-off because it exceeds the approval "
            "threshold."
        ),
        "execution_count": 5,
        "error_count": 0,
        "created_at": _CREATED_AT,
        "updated_at": _UPDATED_AT,
    }


def _red_sea_state() -> Dict[str, Any]:
    """The full recorded workflow state for the flagship demo run."""
    return {
        "status": "awaiting_approval",
        "request": {
            "disruption_report": {
                "event_id": "EV-DEMO-REDSEA-001",
                "headline": "Armed incident reported near Bab-el-Mandeb",
                "description": (
                    "Two security incidents were reported within 24 hours on the "
                    "Bab-el-Mandeb transit corridor, prompting carriers to suspend "
                    "convoys through the southern Red Sea."
                ),
                "source": "Maritime Security Bulletin",
                "reported_at": _CREATED_AT,
            },
            "scenario_request": {
                "event_id": "EV-DEMO-REDSEA-001",
                "disruption_type": "Maritime Security Threat",
                "location": "Bab-el-Mandeb, Red Sea",
                "severity": "High",
                "origin": "Shanghai",
                "destination": "Rotterdam",
                "cargo_value_usd": 1_840_000.0,
                "container_count": 24,
                "transport_mode": "Sea",
                "current_carrier": "Maersk",
                "available_budget_usd": 500_000.0,
                "risk_factors": ["Maritime Security Threat", "Geopolitical Development"],
            },
        },
        "assessment": {
            "event_id": "EV-DEMO-REDSEA-001",
            "disruption_type": "Maritime Security Threat",
            "severity": "High",
            "location": "Bab-el-Mandeb, Red Sea",
            "risk_score": 78,
            "description": (
                "Repeated armed incidents on the Bab-el-Mandeb corridor expose 24 "
                "containers of lithium cells to convoy suspension and war-risk premium "
                "increases."
            ),
            "affected_shipments": ["SHP-1001", "SHP-1002", "SHP-1005"],
            "affected_suppliers": ["SUP-002", "SUP-005"],
            "potential_impact": [
                "War-risk insurance premium raised across Red Sea transits",
                "Convoy suspension adds 10-14 days to Suez routing",
                "24 containers of lithium cells are exposed to reroute cost",
            ],
            "risk_breakdown": {
                "Severity of event": 24,
                "Cargo value at risk": 20,
                "Lane criticality": 16,
                "Source credibility": 10,
                "Geographic spread": 8,
            },
        },
        "scenario_plan": {
            "event_id": "EV-DEMO-REDSEA-001",
            "recommended_scenario_id": "SCN-RS-1",
            "recommendation_rationale": (
                "The Cape of Good Hope reroute is the only alternative that keeps the "
                "lane compliant and inside the delegated budget while restoring a "
                "reliable schedule."
            ),
            "cost_delta_vs_current_usd": 187_000.0,
            "days_delta_vs_current": 10.5,
            "confidence": 0.82,
            "inventory_impact": "Partial coverage from Rotterdam safety stock",
            "inventory_can_cover_disruption": False,
            "inventory_shortage_after": 1200.0,
            "revision_round": 0,
            "scenarios": [
                {
                    "scenario_id": "SCN-RS-1",
                    "name": "Cape of Good Hope reroute",
                    "approach": "Reroute",
                    "carrier": "MSC",
                    "transport_mode": "Sea",
                    "distance_km": 21_400.0,
                    "total_cost_usd": 412_000.0,
                    "total_days": 38.5,
                    "risk_score": 34,
                    "carrier_reliability": 0.88,
                    "weighted_score": 0.721,
                    "feasibility": "Feasible",
                    "rank": 1,
                    "notes": [
                        "Avoids the Bab-el-Mandeb transit entirely",
                        "Within the delegated spend limit",
                    ],
                },
                {
                    "scenario_id": "SCN-RS-2",
                    "name": "China–Europe rail bridge",
                    "approach": "Multimodal",
                    "carrier": "DB Schenker",
                    "transport_mode": "Rail",
                    "distance_km": 11_200.0,
                    "total_cost_usd": 268_000.0,
                    "total_days": 26.0,
                    "risk_score": 46,
                    "carrier_reliability": 0.79,
                    "weighted_score": 0.688,
                    "feasibility": "Feasible",
                    "rank": 2,
                    "notes": ["Lower cost but an additional handoff adds variability"],
                },
                {
                    "scenario_id": "SCN-RS-3",
                    "name": "Partial air freight",
                    "approach": "Air",
                    "carrier": "Lufthansa Cargo",
                    "transport_mode": "Air",
                    "distance_km": 9_050.0,
                    "total_cost_usd": 890_000.0,
                    "total_days": 6.0,
                    "risk_score": 22,
                    "carrier_reliability": 0.93,
                    "weighted_score": 0.612,
                    "feasibility": "Feasible subject to finance approval",
                    "rank": 3,
                    "notes": ["Fastest option but exceeds the delegated spend limit"],
                },
            ],
        },
        "scenario_screening": {
            "recommended_scenario_id": "SCN-RS-1",
            "recommended_verdict": "Approved subject to human approval",
            "scenario_count": 3,
            "all_rejected": False,
            "inventory_impact": "Partial coverage from Rotterdam safety stock",
            "inventory_can_cover_disruption": False,
            "inventory_shortage_after": 1200.0,
            "evaluations": [
                {
                    "scenario_id": "SCN-RS-1",
                    "rank": 1,
                    "carrier": "MSC",
                    "transport_mode": "Sea",
                    "total_cost_usd": 412_000.0,
                    "total_days": 38.5,
                    "risk_score": 34,
                    "verdict": "Approved subject to human approval",
                    "is_compliant": True,
                    "is_within_budget": True,
                    "requires_approval": True,
                    "approval_level": "Finance Director",
                    "violations": [],
                    "warnings": ["Transit extends beyond the original delivery window"],
                    "recommended": True,
                    "reason": (
                        "Compliant and within budget; spend is above the approval "
                        "threshold so a named approver must sign off."
                    ),
                },
                {
                    "scenario_id": "SCN-RS-2",
                    "rank": 2,
                    "carrier": "DB Schenker",
                    "transport_mode": "Rail",
                    "total_cost_usd": 268_000.0,
                    "total_days": 26.0,
                    "risk_score": 46,
                    "verdict": "Approved",
                    "is_compliant": True,
                    "is_within_budget": True,
                    "requires_approval": False,
                    "approval_level": None,
                    "violations": [],
                    "warnings": [],
                    "recommended": False,
                    "reason": "Compliant and within the delegated spend limit.",
                },
                {
                    "scenario_id": "SCN-RS-3",
                    "rank": 3,
                    "carrier": "Lufthansa Cargo",
                    "transport_mode": "Air",
                    "total_cost_usd": 890_000.0,
                    "total_days": 6.0,
                    "risk_score": 22,
                    "verdict": "Approved subject to human approval",
                    "is_compliant": True,
                    "is_within_budget": True,
                    "requires_approval": True,
                    "approval_level": "Executive",
                    "violations": [],
                    "warnings": ["Highest cost of the evaluated alternatives"],
                    "recommended": False,
                    "reason": "Compliant but materially more expensive than the leader.",
                },
            ],
        },
        "rebalancing": {
            "material_id": "MAT-4471",
            "target_plant": "PLANT-NL-01",
            "shortage_before": 3_400.0,
            "safety_stock_requirement": 2_200,
            "required_units": 3_400.0,
            "available_units": 2_200.0,
            "total_transferred_units": 2_200.0,
            "shortage_after": 1_200.0,
            "availability_improvement_percent": 64.7,
            "confidence": 0.77,
            "explanation": (
                "PLANT-DE-02 and PLANT-BE-01 hold surplus above their safety stock; "
                "moving it closes 64.7% of the Rotterdam shortage without breaching any "
                "safety-stock floor."
            ),
            "transfer_recommendations": [
                {
                    "from_plant": "PLANT-DE-02",
                    "to_plant": "PLANT-NL-01",
                    "units": 1_500.0,
                    "source_on_hand_before": 6_200.0,
                    "source_on_hand_after": 4_700.0,
                    "preserves_safety_stock": True,
                },
                {
                    "from_plant": "PLANT-BE-01",
                    "to_plant": "PLANT-NL-01",
                    "units": 700.0,
                    "source_on_hand_before": 3_100.0,
                    "source_on_hand_after": 2_400.0,
                    "preserves_safety_stock": True,
                },
            ],
            "rejected_transfers": [
                {
                    "from_plant": "PLANT-FR-01",
                    "units_requested": 900.0,
                    "reason": "Transfer would take the source below its safety stock.",
                }
            ],
        },
        "audit_report": {
            "proposal_id": "PROP-REDSEA-001",
            "verdict": "Approved subject to human approval",
            "is_approved": True,
            "is_compliant": True,
            "is_within_budget": True,
            "checked_rule_count": 4,
            "violations": [],
            "warnings": [
                {
                    "rule_id": "POL-BUDGET-APPROVAL",
                    "detail": "Spend exceeds the auto-approval threshold; human sign-off required.",
                    "mandatory": False,
                }
            ],
            "budget": {
                "proposed_cost_usd": 412_000.0,
                "available_budget_usd": 500_000.0,
                "remaining_budget_usd": 88_000.0,
                "utilisation_percent": 82.4,
                "is_within_budget": True,
            },
            "approval": {
                "requires_approval": True,
                "approval_level": "Finance Director",
                "reasons": [
                    "Proposed spend exceeds the delegated approval threshold",
                    "Recovery is a high-impact reroute on a strategic lane",
                ],
            },
            "explanation": (
                "All four compliance rules passed and the proposal fits the available "
                "budget. Because the spend is above the approval threshold, the verdict "
                "requires a named human sign-off before execution."
            ),
            "audit_evidence": [
                {
                    "check": "Max spend",
                    "outcome": "Passed",
                    "detail": "Proposed spend is within the single-action limit.",
                    "source": "app.tools.compliance",
                },
                {
                    "check": "Restricted countries",
                    "outcome": "Passed",
                    "detail": "No restricted country appears on the recovery route.",
                    "source": "app.tools.compliance",
                },
                {
                    "check": "Carrier reliability",
                    "outcome": "Passed",
                    "detail": "MSC reliability 0.88 is above the 0.60 floor.",
                    "source": "app.tools.compliance",
                },
                {
                    "check": "Budget fit",
                    "outcome": "Passed",
                    "detail": "Cost utilises 82.4% of the available budget.",
                    "source": "app.tools.budget",
                },
                {
                    "check": "Approval level",
                    "outcome": "Approval required",
                    "detail": "Spend above threshold requires a Finance Director decision.",
                    "source": "app.tools.approval",
                },
            ],
        },
        "decisions": [
            {
                "step": 1,
                "action": "disruption_sensing",
                "reason": "A new maritime security event must be assessed before routing.",
            },
            {
                "step": 2,
                "action": "scenario_planning",
                "reason": "A High severity assessment requires ranked recovery alternatives.",
            },
            {
                "step": 3,
                "action": "inventory_rebalancing",
                "reason": "Rotterdam holds partial stock that may offset the disruption.",
            },
            {
                "step": 4,
                "action": "compliance_audit",
                "reason": "The leading alternative must be validated before approval.",
            },
            {
                "step": 5,
                "action": "approval_gate",
                "reason": "The audit verdict requires an authenticated human decision.",
            },
        ],
        "tasks": [
            {
                "task_id": "TASK-RS-1",
                "agent": "disruption_sensing",
                "objective": "Assess the event and score its deterministic risk.",
                "reason": "Step 1: read the inbound maritime security report.",
                "requested_by": "supervisor",
                "step": 1,
                "attempt": 1,
                "tools": ["news.search", "maritime_alerts.list"],
                "inputs": {"event_id": "EV-DEMO-REDSEA-001"},
            },
            {
                "task_id": "TASK-RS-2",
                "agent": "scenario_planning",
                "objective": "Build and rank recovery alternatives for the lane.",
                "reason": "Step 2: a High severity assessment needs ranked options.",
                "requested_by": "supervisor",
                "step": 2,
                "attempt": 1,
                "tools": ["mapping.get_route", "carriers.list"],
                "inputs": {"origin": "Shanghai", "destination": "Rotterdam"},
            },
            {
                "task_id": "TASK-RS-3",
                "agent": "inventory_rebalancing",
                "objective": "Rebalance stock to cover the Rotterdam shortage.",
                "reason": "Step 3: destination holds partial safety stock.",
                "requested_by": "supervisor",
                "step": 3,
                "attempt": 1,
                "tools": ["sap.list_inventory"],
                "inputs": {"material_id": "MAT-4471"},
            },
            {
                "task_id": "TASK-RS-4",
                "agent": "compliance_audit",
                "objective": "Validate the leading alternative against the policy set.",
                "reason": "Step 4: deterministic validation before approval.",
                "requested_by": "supervisor",
                "step": 4,
                "attempt": 1,
                "tools": ["compliance.validate", "budget.validate"],
                "inputs": {"scenario_id": "SCN-RS-1"},
            },
        ],
        "agent_executions": [
            {
                "execution_id": "EXEC-RS-1",
                "task_id": "TASK-RS-1",
                "agent": "disruption_sensing",
                "attempt": 1,
                "status": "completed",
                "started_at": "2026-12-18T09:14:05+00:00",
                "duration_ms": 1_840.0,
                "result_summary": "Assessed as High severity (risk 78/100).",
                "findings": [],
                "error": "",
                "tool_calls": [
                    {
                        "tool": "news.search",
                        "arguments": {"query": "Bab-el-Mandeb incident"},
                        "outcome": "3 corroborating reports retrieved.",
                        "status": "ok",
                        "duration_ms": 420.0,
                        "is_mock": True,
                    },
                    {
                        "tool": "maritime_alerts.list",
                        "arguments": {"region": "Red Sea"},
                        "outcome": "1 active convoy-suspension alert.",
                        "status": "ok",
                        "duration_ms": 260.0,
                        "is_mock": True,
                    },
                ],
            },
            {
                "execution_id": "EXEC-RS-2",
                "task_id": "TASK-RS-2",
                "agent": "scenario_planning",
                "attempt": 1,
                "status": "completed",
                "started_at": "2026-12-18T09:16:10+00:00",
                "duration_ms": 3_120.0,
                "result_summary": "3 alternatives ranked; leader SCN-RS-1.",
                "findings": [],
                "error": "",
                "tool_calls": [
                    {
                        "tool": "mapping.get_route",
                        "arguments": {"origin": "Shanghai", "destination": "Rotterdam"},
                        "outcome": "Cape corridor distance 21,400 km.",
                        "status": "ok",
                        "duration_ms": 380.0,
                        "is_mock": True,
                    },
                    {
                        "tool": "carriers.list",
                        "arguments": {"lane": "CN-EU"},
                        "outcome": "3 carriers with reliability scores returned.",
                        "status": "ok",
                        "duration_ms": 310.0,
                        "is_mock": True,
                    },
                ],
            },
            {
                "execution_id": "EXEC-RS-3",
                "task_id": "TASK-RS-3",
                "agent": "inventory_rebalancing",
                "attempt": 1,
                "status": "completed",
                "started_at": "2026-12-18T09:19:30+00:00",
                "duration_ms": 1_270.0,
                "result_summary": "2,200 units transferable, closing 64.7% of the shortage.",
                "findings": [],
                "error": "",
                "tool_calls": [
                    {
                        "tool": "sap.list_inventory",
                        "arguments": {"material_id": "MAT-4471"},
                        "outcome": "4 plant positions returned.",
                        "status": "ok",
                        "duration_ms": 240.0,
                        "is_mock": True,
                    }
                ],
            },
            {
                "execution_id": "EXEC-RS-4",
                "task_id": "TASK-RS-4",
                "agent": "compliance_audit",
                "attempt": 1,
                "status": "completed",
                "started_at": "2026-12-18T09:22:05+00:00",
                "duration_ms": 980.0,
                "result_summary": "4 rules checked; verdict requires human approval.",
                "findings": [],
                "error": "",
                "tool_calls": [
                    {
                        "tool": "compliance.validate",
                        "arguments": {"scenario_id": "SCN-RS-1"},
                        "outcome": "No violations; 1 non-mandatory warning.",
                        "status": "ok",
                        "duration_ms": 210.0,
                        "is_mock": False,
                    },
                    {
                        "tool": "budget.validate",
                        "arguments": {"proposed_cost_usd": 412000},
                        "outcome": "Within budget; 82.4% utilisation.",
                        "status": "ok",
                        "duration_ms": 150.0,
                        "is_mock": False,
                    },
                ],
            },
        ],
        "replanning": [],
        "approval_history": [],
        "errors": [],
        "recommendation": {
            "event_id": "EV-DEMO-REDSEA-001",
            "status": "awaiting_approval",
            "headline": "Red Sea security threat: reroute via Cape of Good Hope",
            "summary": (
                "Adopt the Cape of Good Hope reroute (SCN-RS-1) and rebalance 2,200 "
                "units to Rotterdam. Compliant and within budget; awaiting a Finance "
                "Director decision."
            ),
            "recommended_scenario_id": "SCN-RS-1",
            "recommended_carrier": "MSC",
            "audit_verdict": "Approved subject to human approval",
            "requires_approval": True,
            "approval_level": "Finance Director",
        },
    }


# ---------------------------------------------------------------------------
# Public fallback interface
# ---------------------------------------------------------------------------

def demo_overview() -> Dict[str, Any]:
    """KPI counts and the latest runs, shaped like ``platform_overview``."""
    runs = demo_runs()
    counts = {
        "runs": len(runs),
        "awaiting_approval": sum(1 for run in runs if run["awaiting_approval"]),
        "failed": sum(
            1
            for run in runs
            if run["status"] in {"no_compliant_recovery", "no_feasible_recovery", "failed"}
        ),
        "rejected": sum(1 for run in runs if run["status"] == "approval_rejected"),
        "agent_executions": sum(run["execution_count"] for run in runs),
        "errors": sum(run["error_count"] for run in runs),
        "by_status": _status_mix(runs),
        "shipments": len(_SHIPMENTS),
        "suppliers": len(_SUPPLIERS),
    }
    return {
        "counts": counts,
        "latest_runs": runs[:5],
        "data_sources": {
            "shipments": DEMO_LABEL,
            "workflow_history": DEMO_LABEL,
            "inventory": "SAP connector (simulated unless live credentials are configured)",
        },
        "demo": True,
        "source": DEMO_LABEL,
    }


def _status_mix(runs: List[Dict[str, Any]]) -> Dict[str, int]:
    mix: Dict[str, int] = {}
    for run in runs:
        mix[run["status"]] = mix.get(run["status"], 0) + 1
    return mix


def demo_runs(
    *, limit: int = 25, status: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Run summaries, newest first, optionally filtered by status."""
    runs = [_red_sea_summary(), *_ancillary_runs()]
    if status:
        runs = [run for run in runs if run["status"] == status]
    return runs[:limit]


def demo_run_detail(thread_id: str) -> Optional[Dict[str, Any]]:
    """One run with its full state, or ``None`` when the thread is unknown."""
    summary_by_id = {run["thread_id"]: run for run in demo_runs()}
    summary = summary_by_id.get(thread_id)
    if summary is None:
        return None
    state: Dict[str, Any] = {"status": summary["status"]}
    if thread_id == "EV-DEMO-REDSEA-001":
        state = _red_sea_state()
    return {
        **summary,
        "state": state,
        "demo": True,
        "source": DEMO_LABEL,
    }


def demo_disruptions(*, limit: int = 25) -> List[Dict[str, Any]]:
    """Disruption rows with the assessment and supervisor decision attached."""
    rows: List[Dict[str, Any]] = []
    for summary in demo_runs():
        is_red_sea = summary["thread_id"] == "EV-DEMO-REDSEA-001"
        rows.append(
            {
                **summary,
                "reported_headline": summary["headline"],
                "source": "Maritime Security Bulletin" if is_red_sea else "Operations feed",
                "affected_shipments": (
                    ["SHP-1001", "SHP-1002", "SHP-1005"] if is_red_sea else []
                ),
                "affected_suppliers": ["SUP-002", "SUP-005"] if is_red_sea else [],
                "risk_breakdown": (
                    {
                        "Severity of event": 24,
                        "Cargo value at risk": 20,
                        "Lane criticality": 16,
                        "Source credibility": 10,
                        "Geographic spread": 8,
                    }
                    if is_red_sea
                    else {}
                ),
                "potential_impact": (
                    [
                        "War-risk insurance premium raised across Red Sea transits",
                        "Convoy suspension adds 10-14 days to Suez routing",
                    ]
                    if is_red_sea
                    else []
                ),
                "supervisor_decision": {
                    "step": 5,
                    "action": "approval_gate",
                    "reason": "The audit verdict requires an authenticated human decision.",
                }
                if is_red_sea
                else {
                    "step": 5,
                    "action": "finalize",
                    "reason": "Recovery finalised from deterministic validation.",
                },
                "recommendation": {
                    "headline": summary["headline"],
                    "status": summary["status"],
                    "requires_approval": summary["awaiting_approval"],
                },
            }
        )
    return rows[:limit]


__all__ = [
    "DEMO_LABEL",
    "demo_disruptions",
    "demo_overview",
    "demo_run_detail",
    "demo_runs",
    "demo_shipments",
]
