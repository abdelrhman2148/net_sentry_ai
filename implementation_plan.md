# Phase 6: Enterprise Scale & Visualization

## Goal Description
Elevate NetSentry AI from a functional prototype to a production-grade network monitoring system. This phase focuses on performance optimization (async tasks), visual depth (topology graphs), and reliability (testing).

## User Review Required
> [!IMPORTANT]
> **Redis Dependency**: We will introduce Redis as a dependency for the task queue. This requires updating `docker-compose.yml`.

> [!WARNING]
> **Database Migration**: If we change the `AnalysisRecord` model for pagination or new fields, a migration will be required.

## Retrospective: What We Missed
Before starting Phase 6, we acknowledge the following gaps from previous phases:
1.  **Blocking Operations**: Large PCAP uploads currently block the main thread.
2.  **Test Coverage**: Critical security modules lack comprehensive tests.
3.  **Scalability**: No pagination for large datasets.

## Proposed Changes

### Backend Infrastructure
#### [MODIFY] [requirements.txt](file:///Users/cyber/Documents/Projects/net_sentry_ai/backend/requirements.txt)
- Add `celery`, `redis`, `pytest`, `pytest-asyncio`.

#### [NEW] [tasks.py](file:///Users/cyber/Documents/Projects/net_sentry_ai/backend/tasks.py)
- Implement Celery tasks for `process_pcap` and `train_model`.

#### [MODIFY] [main.py](file:///Users/cyber/Documents/Projects/net_sentry_ai/backend/main.py)
- Offload `/upload` processing to Celery task.
- Add `/tasks/{task_id}` endpoint to check status.

### Frontend Visualization
#### [NEW] [NetworkTopology.tsx](file:///Users/cyber/Documents/Projects/net_sentry_ai/frontend/src/components/NetworkTopology.tsx)
- Implement a Force-Directed Graph using `react-force-graph` or `d3`.
- Visualize connections between Source and Destination IPs.
- Color code nodes by threat severity.

#### [MODIFY] [page.tsx](file:///Users/cyber/Documents/Projects/net_sentry_ai/frontend/src/app/page.tsx)
- Integrate `NetworkTopology` component.
- Add "System Status" widget (placeholder for now, or real if backend supports it).

### Quality Assurance
#### [NEW] [test_core.py](file:///Users/cyber/Documents/Projects/net_sentry_ai/backend/test_core.py)
- Comprehensive tests for `PacketAnalyzer` and `Firewall`.

## Verification Plan

### Automated Tests
- Run new Pytest suite:
  ```bash
  cd backend
  pytest test_core.py
  ```

### Manual Verification
1.  **Async Upload**: Upload a large PCAP (10MB+). Verify UI shows "Processing..." and doesn't freeze. Verify completion notification.
2.  **Topology Graph**: Navigate to the dashboard. Verify nodes appear and interact (drag/zoom).
3.  **Redis**: Verify Redis container is running and receiving tasks.
