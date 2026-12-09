# Project instructions

## Application architecture

- Keep ITSM presentation in feature modules and route files as thin wrappers, so operations share one consistent workspace.
- Public routes contain clearly labeled demonstration data; private conversations require signed-in ownership and database row-level isolation.
- All infrastructure operations remain explicitly simulated until authorized integrations are connected; never report a simulation as a live verified change.
- Use the configured AI provider behind authenticated server functions and render native streamed text through AI Elements.
- Profile signup creates a new isolated organization with a protected administrator role; never join a tenant from user-editable metadata.
