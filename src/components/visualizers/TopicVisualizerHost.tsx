"use client";

import type { PublicQuestionRecord, VisualizerType } from "@/lib/types";
import { AlgoRaceVisualizer } from "./AlgoRaceVisualizer";
import { ArrayGridVisualizer } from "./ArrayGridVisualizer";
import { IntervalBranchVisualizer } from "./IntervalBranchVisualizer";
import { RangeLoopVisualizer } from "./RangeLoopVisualizer";
import { RecursionStackVisualizer } from "./RecursionStackVisualizer";

export function TopicVisualizerHost({
  type,
  questions = [],
}: {
  type: VisualizerType;
  questions?: PublicQuestionRecord[];
}) {
  switch (type) {
    case "interval-branch":
      return <IntervalBranchVisualizer questions={questions} />;
    case "range-loop":
      return <RangeLoopVisualizer questions={questions} />;
    case "array-grid":
      return <ArrayGridVisualizer questions={questions} />;
    case "recursion-stack":
      return <RecursionStackVisualizer questions={questions} />;
    case "algo-race":
      return <AlgoRaceVisualizer questions={questions} />;
    default:
      return <IntervalBranchVisualizer questions={questions} />;
  }
}
