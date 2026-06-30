"""Planning engine package.

The planner is built behind the :class:`PlannerEngine` interface so the
current heuristic implementation can be replaced by a LangGraph-based engine
later without any change to the service, controller, or frontend.
"""
