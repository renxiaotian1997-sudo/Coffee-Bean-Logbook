
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { WheelNode } from '../types';

interface SelectionWheelProps {
  data: WheelNode;
  onSelect: (value: string) => void;
  selectedValue?: string;
}

// Extended interface for D3 nodes to include animation properties
interface AnimatedNode extends d3.HierarchyRectangularNode<WheelNode> {
  current: { x0: number; x1: number; y0: number; y1: number };
  target: { x0: number; x1: number; y0: number; y1: number };
}

export const SelectionWheel: React.FC<SelectionWheelProps> = ({ data, onSelect, selectedValue }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<d3.Selection<SVGPathElement, AnimatedNode, SVGGElement, unknown> | null>(null);
  const colorScaleRef = useRef<d3.ScaleLinear<string, string, never> | null>(null);
  
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Effect 1: Initialization (Structure & Logic) - Depends only on Data to prevent reset on selection
  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    // Radius designed to fit Center + 2 Levels.
    // Max y = 3. Total diameter = 6 units. 
    // width / 6 ensures it fits.
    const radius = width / 6; 

    const color = d3.scaleLinear<string>()
      .domain([0, 5])
      .range(["#FFB300", "#FF5722"])
      .interpolate(d3.interpolateHcl);
    colorScaleRef.current = color;

    const hierarchy = d3.hierarchy(data)
      .sum(d => d.children ? 0 : 1) 
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const root = d3.partition<WheelNode>()
      .size([2 * Math.PI, hierarchy.height + 1])
      (hierarchy) as unknown as AnimatedNode;

    let focus = root;

    root.each(d => {
      (d as unknown as AnimatedNode).current = {
          x0: d.x0,
          x1: d.x1,
          y0: d.y0,
          y1: d.y1
      };
    });

    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [-420, -420, 840, 840]) // Padding to prevent clipping
      .style("font-family", "sans-serif");

    const arc = d3.arc<AnimatedNode>()
      .startAngle(d => d.current.x0)
      .endAngle(d => d.current.x1)
      .padAngle(d => Math.min((d.data.children ? 0.01 : 0.005), (d.current.x1 - d.current.x0) / 2))
      .padRadius(radius * 1.5)
      .innerRadius(d => d.current.y0 * radius)
      .outerRadius(d => Math.max(d.current.y0 * radius, d.current.y1 * radius - 1));

    const g = svg.append("g");

    // Draw Slices
    const path = g.append("g")
      .selectAll("path")
      .data(root.descendants().slice(1) as AnimatedNode[])
      .join("path")
      .attr("fill", d => color(d.depth))
      .attr("fill-opacity", d => arcVisible(d.current) ? (d.children ? 0.9 : 0.7) : 0)
      .attr("pointer-events", d => arcVisible(d.current) ? "auto" : "none")
      .attr("d", d => arc(d))
      .style("cursor", "pointer") as d3.Selection<SVGPathElement, AnimatedNode, SVGGElement, unknown>;

    pathRef.current = path;

    // Draw Labels
    const label = g.append("g")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .style("user-select", "none")
      .selectAll("text")
      .data(root.descendants().slice(1) as AnimatedNode[])
      .join("text")
      .attr("dy", "0.35em")
      .attr("opacity", d => +labelVisible(d.current))
      .attr("transform", d => labelTransform(d.current))
      .text(d => d.data.name)
      // Dynamic Font Size: Level 1 (Inner) = 22px, Level 2 (Outer) = 18px based on distance from root
      .style("font-size", d => {
          const dist = d.depth - root.depth;
          return dist === 1 ? "22px" : "18px";
      })
      .style("font-weight", "bold")
      .style("fill", "white")
      .style("text-shadow", d => labelVisible(d.current) ? "0px 1px 3px rgba(0,0,0,0.4)" : "none");

    const centerGroup = svg.append("g")
      .attr("cursor", "pointer");

    centerGroup.append("circle")
      .attr("r", radius)
      .attr("fill", "white")
      .attr("fill-opacity", 0.95)
      .attr("filter", "drop-shadow(0px 4px 4px rgba(0,0,0,0.1))")
      .on("click", () => clickCenter());

    const centerText = centerGroup.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .text(data.name)
      .style("font-size", "18px")
      .style("font-weight", "800")
      .style("fill", "#d97706")
      .attr("pointer-events", "none");

    function clickNode(event: MouseEvent, p: AnimatedNode) {
      event.stopPropagation();
      
      // Case 1: Leaf Node -> Select it, don't zoom
      if (!p.children) {
          onSelectRef.current(p.data.name);
          return; 
      }

      // Case 2: Category Node -> Zoom In
      focus = p; 
      transition(p);
    }

    function clickCenter() {
        // Case 3: Navigate Back One Level
        if (focus === root) return; // Already at top
        
        if (focus.parent) {
            focus = focus.parent as AnimatedNode;
            transition(focus);
        }
    }

    function transition(p: AnimatedNode) {
        const isRoot = p === root;
        centerText.text(isRoot ? data.name : "← Back");
        centerText.style("fill", isRoot ? "#d97706" : "#5c4038");

        root.each(d => {
            const node = d as unknown as AnimatedNode;
            node.target = {
                x0: Math.max(0, Math.min(1, (node.x0 - p.x0) / (p.x1 - p.x0))) * 2 * Math.PI,
                x1: Math.max(0, Math.min(1, (node.x1 - p.x0) / (p.x1 - p.x0))) * 2 * Math.PI,
                y0: Math.max(0, node.y0 - p.depth),
                y1: Math.max(0, node.y1 - p.depth)
            };
        });

        const t = g.transition().duration(750) as d3.Transition<SVGGElement, unknown, null, undefined>;

        path.transition(t)
            .tween("data", d => {
                const i = d3.interpolate(d.current, d.target);
                return (t: number) => d.current = i(t);
            })
            .filter(function(d) {
                // @ts-ignore
                return +this.getAttribute("fill-opacity") > 0 || arcVisible(d.target);
            })
            .attr("fill-opacity", d => arcVisible(d.target) ? (d.children ? 0.9 : 0.7) : 0)
            .attr("pointer-events", d => arcVisible(d.target) ? "auto" : "none")
            .attrTween("d", d => () => arc(d));

        label.filter(function(d) {
                // @ts-ignore
                return +this.getAttribute("opacity") > 0 || labelVisible(d.target);
            })
            .transition(t)
            .attr("opacity", d => +labelVisible(d.target))
            .attrTween("transform", d => () => labelTransform(d.current))
            .style("font-size", d => {
                // Dynamic Font Size: Level 1 relative to focus = 22px, Level 2 = 18px
                const dist = d.depth - p.depth;
                return dist === 1 ? "22px" : "18px";
            })
            // Ensure text shadow is removed for hidden elements
            .style("text-shadow", d => labelVisible(d.target) ? "0px 1px 3px rgba(0,0,0,0.4)" : "none");
    }

    function arcVisible(d: { y0: number; y1: number; x0: number; x1: number } | undefined) {
      if (!d) return false; 
      // Show up to 2 outer rings relative to current focus.
      // y1 <= 3 covers relative depths 1 and 2.
      return d.y1 <= 3 && d.y0 >= 1 && d.x1 > d.x0;
    }

    function labelVisible(d: { y0: number; y1: number; x0: number; x1: number } | undefined) {
      if (!d) return false; 
      return d.y1 <= 3 && d.y0 >= 1 && (d.y1 - d.y0) * (d.x1 - d.x0) > 0.03;
    }

    function labelTransform(d: { y0: number; y1: number; x0: number; x1: number }) {
      if (!d) return "translate(0,0)";
      const x = (d.x0 + d.x1) / 2 * 180 / Math.PI;
      const y = (d.y0 + d.y1) / 2 * radius;
      return `rotate(${x - 90}) translate(${y},0) rotate(${x < 180 ? 0 : 180})`;
    }

    path.on("click", (e, d) => clickNode(e, d));

  }, [data]);

  // Effect 2: Visual Updates (Color & Pulse)
  useEffect(() => {
      if (!pathRef.current || !colorScaleRef.current) return;

      pathRef.current.transition().duration(300)
          .attr("fill", (d) => {
              if (d.data.name === selectedValue) return "#5c4038";
              return colorScaleRef.current!(d.depth);
          });

      if (selectedValue) {
          const selectedNode = pathRef.current.filter(d => d.data.name === selectedValue);
          if (!selectedNode.empty()) {
              selectedNode.raise()
                .transition().duration(200)
                .attr("transform", "scale(1.05)")
                .transition().duration(200)
                .attr("transform", "scale(1)");
          }
      }
  }, [selectedValue]);

  return (
    <div className="relative w-full max-w-[450px] aspect-square mx-auto animate-scale-in">
      <svg ref={svgRef} className="w-full h-full drop-shadow-2xl" style={{ filter: 'drop-shadow(0px 10px 20px rgba(251, 146, 60, 0.3))' }}></svg>
    </div>
  );
};
