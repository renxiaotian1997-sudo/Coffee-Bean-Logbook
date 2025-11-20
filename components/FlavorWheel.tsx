
import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { FlavorNode, Language } from '../types';
import { getFlavorWheel } from '../constants';

interface FlavorWheelProps {
  onSelectFlavor: (flavor: string) => void;
  selectedFlavors: string[];
  language: Language;
}

export const FlavorWheel: React.FC<FlavorWheelProps> = ({ onSelectFlavor, selectedFlavors, language }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [rootNode, setRootNode] = useState<d3.HierarchyRectangularNode<FlavorNode> | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [currentRoot, setCurrentRoot] = useState<d3.HierarchyRectangularNode<FlavorNode> | null>(null);
  
  const wheelData = getFlavorWheel(language);
  
  // Use Ref for callback to avoid D3 re-init on render when parent state changes
  const onSelectRef = useRef(onSelectFlavor);
  useEffect(() => {
    onSelectRef.current = onSelectFlavor;
  }, [onSelectFlavor]);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 600;
    const height = 600;
    const radius = width / 6;

    // Clear previous render
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [-width / 2, -height / 2, width, height])
      .style("font-family", "sans-serif");

    // Process Data
    const hierarchy = d3.hierarchy<FlavorNode>(wheelData)
      .sum((d) => (d.children ? 0 : 1))
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const root = d3.partition<FlavorNode>()
      .size([2 * Math.PI, hierarchy.height + 1])
      (hierarchy);
    
    root.each(d => {
        // Adjust coordinate system for radial layout
        // Use object copy to safely handle interpolation
        // @ts-ignore
        d.current = { x0: d.x0, x1: d.x1, y0: d.y0, y1: d.y1 };
    });

    setRootNode(root);
    setCurrentRoot(root);

    // Use <any> generic to avoid type errors with custom 'current' property
    const arc = d3.arc<any>()
      .startAngle(d => d.current.x0)
      .endAngle(d => d.current.x1)
      .padAngle(d => Math.min((d.data.children ? 0.01 : 0.005), (d.current.x1 - d.current.x0) / 2))
      .padRadius(radius * 1.5)
      .innerRadius(d => d.current.y0 * radius)
      .outerRadius(d => Math.max(d.current.y0 * radius, d.current.y1 * radius - 1));

    // Draw Arcs
    const path = svg.append("g")
      .selectAll("path")
      .data(root.descendants().slice(1), (d: any) => d.data.name)
      .join("path")
      .attr("fill", d => {
        // Inherit color from parent if not present
        let curr: any = d;
        while (curr && !curr.data.color) {
          curr = curr.parent;
        }
        return curr?.data.color || "#ccc";
      })
      .attr("fill-opacity", (d: any) => arcVisible(d.current) ? (d.children ? 0.8 : 0.6) : 0)
      .attr("pointer-events", (d: any) => arcVisible(d.current) ? "auto" : "none")
      .attr("d", (d: any) => arc(d));

    // Draw Labels
    const label = svg.append("g")
      .attr("pointer-events", "none")
      .attr("text-anchor", "middle")
      .style("user-select", "none")
      .selectAll("text")
      .data(root.descendants().slice(1), (d: any) => d.data.name)
      .join("text")
      .attr("dy", "0.35em")
      .attr("fill-opacity", (d: any) => +labelVisible(d.current))
      .attr("transform", (d: any) => labelTransform(d.current))
      .text(d => d.data.name)
      .style("font-size", "12px")
      .style("font-weight", "600")
      .style("fill", "#333");

    // Center Circle (Back Button)
    const parent = svg.append("circle")
      .datum(root)
      .attr("r", radius)
      .attr("fill", "white")
      .attr("pointer-events", "all")
      .on("click", (_event, p) => clicked(p));

    const centerText = svg.append("text")
      .datum(root)
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .text(wheelData.name)
      .style("font-size", "14px")
      .style("font-weight", "bold")
      .style("fill", "#5c4038")
      .attr("pointer-events", "none");


    // Interaction Logic
    function clicked(p: any) {
      setCurrentRoot(p);
      
      // If leaf node, toggle selection instead of zooming in further
      if (!p.children) {
          onSelectRef.current(p.data.name);
          
          // Visual feedback on click + Auto Return to Root
          const targetPath = path.filter(d => d === p);
          targetPath
            .transition().duration(150)
            .attr("stroke", "#5c4038")
            .attr("stroke-width", 3)
            .transition().duration(150)
            .attr("stroke", "none")
            .on("end", () => {
                // If we are deep in hierarchy, return to root to allow picking from other categories easily
                if (p !== root) {
                    clicked(root);
                }
            });
          return; 
      }

      parent.datum(p.parent || root);

      // Transition Logic
      root.each(d => (d as any).target = {
        x0: Math.max(0, Math.min(1, (d.x0 - p.x0) / (p.x1 - p.x0))) * 2 * Math.PI,
        x1: Math.max(0, Math.min(1, (d.x1 - p.x0) / (p.x1 - p.x0))) * 2 * Math.PI,
        y0: Math.max(0, d.y0 - p.depth),
        y1: Math.max(0, d.y1 - p.depth)
      });

      const t = svg.transition().duration(750) as d3.Transition<SVGSVGElement, unknown, null, undefined>;

      path.transition(t)
        .tween("data", (d: any) => {
          const i = d3.interpolate(d.current, d.target);
          return (t: number) => d.current = i(t);
        })
        .filter(function(d: any) {
          // @ts-ignore
          return (+this.getAttribute("fill-opacity") > 0) || arcVisible(d.target);
        })
        .attr("fill-opacity", (d: any) => arcVisible(d.target) ? (d.children ? 0.8 : 0.6) : 0)
        .attr("pointer-events", (d: any) => arcVisible(d.target) ? "auto" : "none")
        .attrTween("d", (d: any) => () => arc(d) || ""); // FIXED: pass 'd' (node), not 'd.current'

      label.filter(function(d: any) {
          // @ts-ignore
          return (+this.getAttribute("fill-opacity") > 0) || labelVisible(d.target);
        })
        .transition(t)
        .attr("fill-opacity", (d: any) => +labelVisible(d.target))
        .attrTween("transform", (d: any) => () => labelTransform(d.current));
        
      // Update center text
      centerText.text(p.depth === 0 ? wheelData.name : (language === 'zh' ? "返回" : "Back"));
    }

    // Handling click on slices
    path.on("click", (_event, p) => clicked(p));

    function arcVisible(d: any) {
      if (!d) return false; 
      return d.y1 <= 3 && d.y0 >= 1 && d.x1 > d.x0;
    }

    function labelVisible(d: any) {
      if (!d) return false;
      return d.y1 <= 3 && d.y0 >= 1 && (d.y1 - d.y0) * (d.x1 - d.x0) > 0.03;
    }

    function labelTransform(d: any) {
      if (!d) return "translate(0,0)";
      const x = (d.x0 + d.x1) / 2 * 180 / Math.PI;
      const y = (d.y0 + d.y1) / 2 * radius;
      return `rotate(${x - 90}) translate(${y},0) rotate(${x < 180 ? 0 : 180})`;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wheelData, language]); // Dependencies updated to exclude onSelectFlavor

  return (
    <div className="relative w-full aspect-square max-w-[500px] mx-auto">
       <svg ref={svgRef} className="w-full h-full drop-shadow-xl"></svg>
       <div className="absolute bottom-0 left-0 right-0 text-center text-xs text-gray-400 pointer-events-none">
         {language === 'zh' ? "点击内部扇区返回，外部扇区选择。" : "Tap inner segments to back out, outer to select."}
       </div>
    </div>
  );
};
