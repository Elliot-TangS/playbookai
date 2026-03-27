"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeProps,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "@dagrejs/dagre";
import {
  CheckCircle2,
  ChevronRight,
  Crown,
  Lock,
  Play,
  Radar,
  Shield,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { FrameworkNode, World } from "@/types/learning";

function useMounted() {
  const [m, set] = useState(false);
  // Suppress the lint — this is the standard SSR hydration guard pattern.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => set(true), []);
  return m;
}

// ── Dagre layout ─────────────────────────────────────────────────────

const NODE_WIDTH = 260;
const NODE_HEIGHT = 72;

function applyDagreLayout(
  rfNodes: Node[],
  rfEdges: Edge[],
  direction: "TB" | "LR" = "TB",
): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: direction, nodesep: 60, ranksep: 80 });

  for (const node of rfNodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const edge of rfEdges) {
    g.setEdge(edge.source, edge.target);
  }

  dagre.layout(g);

  return rfNodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
    };
  });
}

// ── Custom node component ────────────────────────────────────────────

interface FrameworkNodeData extends Record<string, unknown> {
  frameworkNode: FrameworkNode;
  isCurrent: boolean;
  isRecommended: boolean;
  zoneName: string;
}

function getKindLabel(kind: FrameworkNode["kind"]) {
  switch (kind) {
    case "mission": return "Mission";
    case "checkpoint": return "Checkpoint";
    case "boss": return "Boss";
    case "repair": return "Repair";
    case "review": return "Review";
  }
}

function KindIcon({ kind }: { kind: FrameworkNode["kind"] }) {
  switch (kind) {
    case "mission": return <Play className="size-3.5" />;
    case "checkpoint": return <Shield className="size-3.5" />;
    case "boss": return <Crown className="size-3.5" />;
    case "repair": return <Wrench className="size-3.5" />;
    case "review": return <Radar className="size-3.5" />;
  }
}

function LearningNode({ data }: NodeProps<Node<FrameworkNodeData>>) {
  const { frameworkNode: node, isCurrent, isRecommended, zoneName } = data;
  const isLocked = node.state === "locked";
  const isCompleted = node.state === "completed";

  // 节点类型视觉强化：Mission / Checkpoint / Boss / Repair / Locked
  const kindStyles = {
    mission: isLocked
      ? ""
      : "border-cyan-200 bg-cyan-50 hover:border-cyan-300",
    checkpoint: isLocked
      ? ""
      : "border-blue-200 bg-blue-50 hover:border-blue-300",
    boss: isLocked
      ? ""
      : "border-rose-200 bg-rose-50 shadow-[0_0_20px_rgba(251,113,133,0.15)] hover:shadow-[0_0_24px_rgba(251,113,133,0.2)]",
    repair: isLocked
      ? ""
      : "border-amber-200 bg-amber-50 hover:border-amber-300",
    review: isLocked
      ? ""
      : "border-violet-200 bg-violet-50 hover:border-violet-300",
  };

  const baseStyles = isLocked
    ? "border-slate-200 bg-slate-50 text-slate-400 cursor-default"
    : isCompleted
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 cursor-pointer hover:border-emerald-300"
      : isCurrent
        ? "border-indigo-300 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-400 cursor-pointer hover:ring-indigo-500"
        : cn(kindStyles[node.kind], "cursor-pointer text-slate-900");

  return (
    <div
      className={cn(
        "group relative flex w-[260px] items-center gap-3 rounded-xl border px-4 py-3 transition-all",
        baseStyles,
      )}
    >
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-none !w-0 !h-0" />
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-none !w-0 !h-0" />

      <div
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          isLocked
            ? "bg-slate-200"
            : isCompleted
              ? "bg-emerald-200"
              : node.kind === "boss"
                ? "bg-rose-200"
                : node.kind === "repair"
                  ? "bg-amber-200"
                  : node.kind === "checkpoint"
                    ? "bg-blue-200"
                    : "bg-white",
        )}
      >
        {isLocked ? (
          <Lock className="size-3.5" />
        ) : isCompleted ? (
          <CheckCircle2 className="size-3.5" />
        ) : (
          <KindIcon kind={node.kind} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-bold">{node.title}</p>
          {isCurrent ? (
            <ChevronRight className="size-3.5 shrink-0 text-indigo-500" />
          ) : null}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-[11px] font-medium text-slate-500">
          <span>{getKindLabel(node.kind)}</span>
          <span>·</span>
          <span>{zoneName}</span>
          {!isLocked ? (
            <>
              <span>·</span>
              <span>{node.estimatedMinutes}m</span>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = {
  learning: LearningNode,
};

// ── Edge styles ──────────────────────────────────────────────────────

function buildEdgeStyle(branch: "main" | "repair" | "review", highlighted: boolean) {
  if (branch === "repair") {
    return {
      stroke: highlighted ? "rgba(245,158,11,0.6)" : "rgba(245,158,11,0.3)", // amber-500
      strokeWidth: 2,
      strokeDasharray: "6 4",
    };
  }
  if (branch === "review") {
    return {
      stroke: highlighted ? "rgba(139,92,246,0.6)" : "rgba(139,92,246,0.3)", // violet-500
      strokeWidth: 2,
      strokeDasharray: "3 5",
    };
  }
  return {
    stroke: highlighted ? "rgba(15,23,42,0.4)" : "rgba(15,23,42,0.15)", // slate-900
    strokeWidth: highlighted ? 3 : 2,
  };
}

// ── Main component ───────────────────────────────────────────────────

interface FrameworkGraphProps {
  world: World;
  onNodeClick?: (nodeId: string) => void;
}

export function FrameworkGraph({ world, onNodeClick }: FrameworkGraphProps) {
  const zoneNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const zone of world.zones) {
      for (const nodeId of zone.nodeIds) {
        map[nodeId] = zone.title;
      }
    }
    return map;
  }, [world.zones]);

  const { initialNodes, initialEdges } = useMemo(() => {
    const rfNodes: Node<FrameworkNodeData>[] = Object.values(world.nodes).map((node) => ({
      id: node.id,
      type: "learning",
      position: { x: 0, y: 0 },
      data: {
        frameworkNode: node,
        isCurrent: node.id === world.currentNodeId,
        isRecommended: world.recommendedRouteNodeIds.includes(node.id),
        zoneName: zoneNameMap[node.id] ?? "",
      },
    }));

    const rfEdges: Edge[] = world.edges.map((edge) => {
      const highlighted =
        edge.highlight === "recommended" &&
        world.recommendedRouteNodeIds.includes(edge.from) &&
        world.recommendedRouteNodeIds.includes(edge.to);

      return {
        id: edge.id,
        source: edge.from,
        target: edge.to,
        type: "default",
        animated: edge.branch === "repair" || edge.branch === "review",
        style: buildEdgeStyle(edge.branch, highlighted),
        label: edge.branch !== "main" ? edge.branch : undefined,
        labelStyle: { fill: "rgba(15,23,42,0.6)", fontSize: 10 },
        labelBgStyle: { fill: "transparent" },
      };
    });

    const layoutedNodes = applyDagreLayout(rfNodes, rfEdges, "TB");

    return { initialNodes: layoutedNodes, initialEdges: rfEdges };
  }, [world, zoneNameMap]);

  const [rfNodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [rfEdges, , onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      const fn = world.nodes[node.id];
      if (fn && fn.state !== "locked" && onNodeClick) {
        onNodeClick(node.id);
      }
    },
    [world.nodes, onNodeClick],
  );

  const mounted = useMounted();
  if (!mounted) return <div className="h-[600px] rounded-2xl border border-border bg-card" />;

  return (
    <div className="h-[600px] overflow-hidden rounded-2xl border border-border bg-card">
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.4}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={32}
          size={1}
          color="rgba(15,23,42,0.1)"
        />
      </ReactFlow>
    </div>
  );
}
