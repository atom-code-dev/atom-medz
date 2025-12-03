"use client";

import React, { useState, useEffect, useRef } from "react";
import { MainLayout } from "@/components/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Users,
  Package,
  FileText,
  Calendar,
  DollarSign,
  Percent,
  Activity,
  Download,
  File,
  FileSpreadsheet,
} from "lucide-react";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

interface AnalysisData {
  stats: {
    totalRevenue: number;
    totalProfit: number;
    totalCustomers: number;
    totalOrders: number;
    avgOrderValue: number;
    growthRate: number;
  };
  revenueData: Array<{
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
  }>;
  salesData: Array<{
    name: string;
    sales: number;
    revenue: number;
  }>;
  categoryData: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  customerData: Array<{
    name: string;
    visits: number;
    spent: number;
  }>;
  performanceMetrics: {
    customerSatisfaction: number;
    inventoryAccuracy: number;
    avgDeliveryTime: number;
    profitMargin: number;
  };
}

export default function AnalysisPage() {
  const [timeRange, setTimeRange] = useState("6months");
  const [selectedMetric, setSelectedMetric] = useState("revenue");
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  
  const chartsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchAnalysisData();
  }, [timeRange]);

  const fetchAnalysisData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analysis?timeRange=${timeRange}`);
      if (response.ok) {
        const data = await response.json();
        setAnalysisData(data);
      } else {
        console.error('Failed to fetch analysis data');
      }
    } catch (error) {
      console.error('Error fetching analysis data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to prepare SVG for canvas rendering
  const prepareSVGForCanvas = (svgElement: SVGElement) => {
    // Clone the SVG to avoid modifying the original
    const clonedSvg = svgElement.cloneNode(true) as SVGElement;
    
    // Set explicit dimensions
    clonedSvg.setAttribute('width', '100%');
    clonedSvg.setAttribute('height', '100%');
    clonedSvg.style.width = '100%';
    clonedSvg.style.height = '100%';
    
    // Ensure viewBox exists
    if (!clonedSvg.getAttribute('viewBox')) {
      const bbox = clonedSvg.getBBox();
      clonedSvg.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);
    }
    
    // Convert CSS styles to inline attributes for better compatibility
    const styleElements = clonedSvg.querySelectorAll('style');
    styleElements.forEach(style => {
      const styleText = style.textContent;
      if (styleText) {
        // Process CSS rules
        const rules = styleText.split('}');
        rules.forEach(rule => {
          if (rule.trim() && rule.includes('{')) {
            const [selector, properties] = rule.split('{');
            if (selector && properties) {
              try {
                const elements = clonedSvg.querySelectorAll(selector.trim());
                elements.forEach(el => {
                  const props = properties.split(';');
                  props.forEach(prop => {
                    if (prop.includes(':')) {
                      const [key, value] = prop.split(':').map(s => s.trim());
                      if (key && value) {
                        // Map CSS properties to SVG attributes
                        const attributeMap: { [key: string]: string } = {
                          'fill': 'fill',
                          'stroke': 'stroke',
                          'stroke-width': 'stroke-width',
                          'opacity': 'opacity',
                          'color': 'fill'
                        };
                        
                        const svgAttr = attributeMap[key.toLowerCase()];
                        if (svgAttr) {
                          el.setAttribute(svgAttr, value);
                        }
                      }
                    }
                  });
                });
              } catch (e) {
                console.warn('Error processing CSS rule:', e);
              }
            }
          }
        });
      }
    });
    
    return clonedSvg;
  };

  // Helper functions to draw charts on canvas
  const drawLineChart = (ctx: CanvasRenderingContext2D, data: any[], title: string) => {
    const padding = 40;
    const width = ctx.canvas.width - 2 * padding;
    const height = ctx.canvas.height - 2 * padding;
    
    // Clear canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Find max values
    const maxValue = Math.max(...data.map(d => Math.max(d.revenue, d.profit)));
    
    // Draw axes
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, ctx.canvas.height - padding);
    ctx.lineTo(ctx.canvas.width - padding, ctx.canvas.height - padding);
    ctx.stroke();
    
    // Draw revenue line
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    data.forEach((d, i) => {
      const x = padding + (i / (data.length - 1)) * width;
      const y = ctx.canvas.height - padding - (d.revenue / maxValue) * height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    
    // Draw profit line
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    data.forEach((d, i) => {
      const x = padding + (i / (data.length - 1)) * width;
      const y = ctx.canvas.height - padding - (d.profit / maxValue) * height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    
    // Add labels
    ctx.fillStyle = '#000';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    data.forEach((d, i) => {
      const x = padding + (i / (data.length - 1)) * width;
      ctx.fillText(d.month, x, ctx.canvas.height - padding + 20);
    });
    
    // Legend
    ctx.textAlign = 'left';
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(padding, 10, 20, 3);
    ctx.fillStyle = '#000';
    ctx.fillText('Revenue', padding + 25, 15);
    
    ctx.fillStyle = '#10b981';
    ctx.fillRect(padding + 100, 10, 20, 3);
    ctx.fillStyle = '#000';
    ctx.fillText('Profit', padding + 125, 15);
  };

  const drawPieChart = (ctx: CanvasRenderingContext2D, data: any[], title: string) => {
    const centerX = ctx.canvas.width / 2;
    const centerY = ctx.canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 40;
    
    // Clear canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    const total = data.reduce((sum, d) => sum + d.value, 0);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    
    let currentAngle = -Math.PI / 2;
    
    data.forEach((d, i) => {
      const sliceAngle = (d.value / total) * 2 * Math.PI;
      
      // Draw slice
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fill();
      
      // Draw label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
      const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${d.value}%`, labelX, labelY);
      
      currentAngle += sliceAngle;
    });
    
    // Legend
    ctx.textAlign = 'left';
    ctx.fillStyle = '#000';
    ctx.font = '12px Arial';
    data.forEach((d, i) => {
      const y = 20 + i * 20;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(10, y - 10, 15, 15);
      ctx.fillStyle = '#000';
      ctx.fillText(d.name, 30, y);
    });
  };

  const drawBarChart = (ctx: CanvasRenderingContext2D, data: any[], title: string) => {
    const padding = 40;
    const width = ctx.canvas.width - 2 * padding;
    const height = ctx.canvas.height - 2 * padding;
    const barWidth = width / data.length * 0.8;
    const barSpacing = width / data.length * 0.2;
    
    // Clear canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    const maxValue = Math.max(...data.map(d => d.revenue));
    
    // Draw axes
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, ctx.canvas.height - padding);
    ctx.lineTo(ctx.canvas.width - padding, ctx.canvas.height - padding);
    ctx.stroke();
    
    // Draw bars
    data.forEach((d, i) => {
      const x = padding + i * (barWidth + barSpacing) + barSpacing / 2;
      const barHeight = (d.revenue / maxValue) * height;
      const y = ctx.canvas.height - padding - barHeight;
      
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(x, y, barWidth, barHeight);
      
      // Labels
      ctx.fillStyle = '#000';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(x + barWidth / 2, ctx.canvas.height - padding + 5);
      ctx.rotate(-Math.PI / 4);
      ctx.fillText(d.name.length > 10 ? d.name.substring(0, 10) + '...' : d.name, 0, 0);
      ctx.restore();
    });
  };

  const drawCustomerChart = (ctx: CanvasRenderingContext2D, data: any[], title: string) => {
    const padding = 40;
    const width = ctx.canvas.width - 2 * padding;
    const height = ctx.canvas.height - 2 * padding;
    const barWidth = width / data.length * 0.6;
    const barSpacing = width / data.length * 0.4;
    
    // Clear canvas
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    const maxSpent = Math.max(...data.map(d => d.spent));
    
    // Draw axes
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, ctx.canvas.height - padding);
    ctx.lineTo(ctx.canvas.width - padding, ctx.canvas.height - padding);
    ctx.stroke();
    
    // Draw bars for spending
    data.forEach((d, i) => {
      const x = padding + i * (barWidth + barSpacing) + barSpacing / 2;
      const barHeight = (d.spent / maxSpent) * height;
      const y = ctx.canvas.height - padding - barHeight;
      
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x, y, barWidth, barHeight);
      
      // Customer name
      ctx.fillStyle = '#000';
      ctx.font = '9px Arial';
      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(x + barWidth / 2, ctx.canvas.height - padding + 5);
      ctx.rotate(-Math.PI / 4);
      ctx.fillText(d.name.length > 8 ? d.name.substring(0, 8) + '...' : d.name, 0, 0);
      ctx.restore();
      
      // Visit count
      ctx.fillStyle = '#666';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${d.visits} visits`, x + barWidth / 2, y - 5);
    });
  };

  const exportToPDF = async () => {
    if (!analysisData || !chartsRef.current) return;
    
    setExporting(true);
    try {
      // Create a new PDF document
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      
      // Title
      pdf.setFontSize(20);
      pdf.text('Business Analysis Report', pageWidth / 2, 20, { align: 'center' });
      
      // Time range
      pdf.setFontSize(12);
      pdf.text(`Time Range: ${timeRange}`, pageWidth / 2, 30, { align: 'center' });
      
      // Date
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, 40, { align: 'center' });
      
      // Key Metrics
      pdf.setFontSize(16);
      pdf.text('Key Metrics', 20, 60);
      
      pdf.setFontSize(12);
      pdf.text(`Total Revenue: ₹${analysisData.stats.totalRevenue.toLocaleString()}`, 20, 75);
      pdf.text(`Total Profit: ₹${analysisData.stats.totalProfit.toLocaleString()}`, 20, 85);
      pdf.text(`Total Customers: ${analysisData.stats.totalCustomers}`, 20, 95);
      pdf.text(`Total Orders: ${analysisData.stats.totalOrders}`, 20, 105);
      pdf.text(`Avg Order Value: ₹${analysisData.stats.avgOrderValue.toFixed(2)}`, 20, 115);
      pdf.text(`Growth Rate: ${analysisData.stats.growthRate.toFixed(1)}%`, 20, 125);
      
      // Capture charts using a more reliable method
      let chartsCaptured = 0;
      
      if (chartsRef.current) {
        // Create a temporary container that mirrors the charts section
        const tempContainer = document.createElement('div');
        tempContainer.style.position = 'absolute';
        tempContainer.style.left = '-9999px';
        tempContainer.style.top = '-9999px';
        tempContainer.style.width = '1200px';
        tempContainer.style.backgroundColor = '#ffffff';
        tempContainer.style.fontFamily = 'Arial, sans-serif';
        tempContainer.style.padding = '20px';
        
        // Clone the entire charts section
        const chartsClone = chartsRef.current.cloneNode(true) as HTMLElement;
        tempContainer.appendChild(chartsClone);
        
        // Process the cloned charts for better rendering
        const processCharts = () => {
          // Force all ResponsiveContainers to have fixed dimensions
          const responsiveContainers = tempContainer.querySelectorAll('.recharts-responsive-container');
          responsiveContainers.forEach(container => {
            (container as HTMLElement).style.width = '1000px';
            (container as HTMLElement).style.height = '400px';
            container.setAttribute('width', '1000');
            container.setAttribute('height', '400');
          });
          
          // Process all SVG elements
          const svgs = tempContainer.querySelectorAll('svg');
          svgs.forEach(svg => {
            svg.setAttribute('width', '100%');
            svg.setAttribute('height', '100%');
            svg.style.width = '100%';
            svg.style.height = '100%';
            svg.style.display = 'block';
            svg.style.visibility = 'visible';
            svg.style.opacity = '1';
            
            // Ensure viewBox exists
            if (!svg.getAttribute('viewBox')) {
              try {
                const bbox = svg.getBBox();
                svg.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);
              } catch (e) {
                // Fallback viewBox
                svg.setAttribute('viewBox', '0 0 1000 400');
              }
            }
            
            // Ensure all chart elements have explicit colors
            const elements = svg.querySelectorAll('path, rect, circle, line, text, g');
            elements.forEach(el => {
              const element = el as SVGElement;
              
              // Set default colors if none exist
              if (!element.getAttribute('fill') || element.getAttribute('fill') === 'none') {
                // Different colors for different chart types
                const parent = element.closest('.recharts-line, .recharts-bar, .recharts-pie');
                if (parent?.classList.contains('recharts-line')) {
                  element.setAttribute('fill', 'none');
                  element.setAttribute('stroke', '#3b82f6');
                } else if (parent?.classList.contains('recharts-bar')) {
                  element.setAttribute('fill', '#10b981');
                } else if (parent?.classList.contains('recharts-pie')) {
                  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
                  const index = Array.from(element.parentNode?.children || []).indexOf(element);
                  element.setAttribute('fill', colors[index % colors.length]);
                } else {
                  element.setAttribute('fill', '#000000');
                }
              }
              
              if (!element.getAttribute('stroke') && element.tagName !== 'text') {
                element.setAttribute('stroke', '#000000');
              }
            });
          });
          
          // Force all chart containers to be visible
          const chartContainers = tempContainer.querySelectorAll('.chart-container');
          chartContainers.forEach(container => {
            (container as HTMLElement).style.display = 'block';
            (container as HTMLElement).style.visibility = 'visible';
            (container as HTMLElement).style.opacity = '1';
            (container as HTMLElement).style.backgroundColor = '#ffffff';
            (container as HTMLElement).style.color = '#000000';
          });
        };
        
        // Add to document and process
        document.body.appendChild(tempContainer);
        
        try {
          // Process the charts
          processCharts();
          
          // Wait a bit for any dynamic content to load
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Capture each chart individually
          const chartContainers = tempContainer.querySelectorAll('.chart-container');
          
          for (let i = 0; i < chartContainers.length; i++) {
            const container = chartContainers[i] as HTMLElement;
            
            try {
              // Capture this specific chart
              const canvas = await html2canvas(container, {
                scale: 1.5,
                backgroundColor: '#ffffff',
                logging: false,
                allowTaint: true,
                useCORS: true,
                removeContainer: false,
                foreignObjectRendering: false,
                async: true,
                width: 1000,
                height: 500,
                scrollX: 0,
                scrollY: -window.scrollY,
                windowWidth: container.scrollWidth,
                windowHeight: container.scrollHeight,
                onclone: (clonedDoc) => {
                  // Additional processing in the cloned document
                  const clonedSvgs = clonedDoc.querySelectorAll('svg');
                  clonedSvgs.forEach(svg => {
                    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
                    svg.style.display = 'block';
                    svg.style.visibility = 'visible';
                    svg.style.opacity = '1';
                  });
                }
              });
              
              const imgData = canvas.toDataURL('image/png', 1.0);
              const imgWidth = pageWidth - 40;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              
              // Add new page for each chart
              if (chartsCaptured > 0) {
                pdf.addPage();
              }
              
              pdf.setFontSize(14);
              const titleElement = container.querySelector('.card-title, h3');
              const chartTitle = titleElement?.textContent || `Chart ${i + 1}`;
              pdf.text(chartTitle, pageWidth / 2, 20, { align: 'center' });
              
              pdf.addImage(imgData, 'PNG', 20, 30, imgWidth, imgHeight);
              chartsCaptured++;
              
            } catch (chartError) {
              console.error(`Failed to capture chart ${i + 1}:`, chartError);
              
              // Fallback: Create a canvas-based chart
              try {
                if (chartsCaptured > 0) {
                  pdf.addPage();
                }
                
                pdf.setFontSize(14);
                const titleElement = container.querySelector('.card-title, h3');
                const chartTitle = titleElement?.textContent || `Chart ${i + 1}`;
                pdf.text(chartTitle, pageWidth / 2, 20, { align: 'center' });
                
                // Create a canvas chart
                const canvas = document.createElement('canvas');
                canvas.width = 1000;
                canvas.height = 400;
                const ctx = canvas.getContext('2d');
                
                if (ctx) {
                  // Draw based on chart type
                  if (i === 0 && analysisData.revenueData) {
                    drawLineChart(ctx, analysisData.revenueData, 'Revenue Trend');
                  } else if (i === 1 && analysisData.categoryData) {
                    drawPieChart(ctx, analysisData.categoryData, 'Sales by Category');
                  } else if (i === 2 && analysisData.salesData) {
                    drawBarChart(ctx, analysisData.salesData.slice(0, 8), 'Top Selling Products');
                  } else if (i === 3 && analysisData.customerData) {
                    drawCustomerChart(ctx, analysisData.customerData.slice(0, 8), 'Customer Analytics');
                  }
                  
                  const fallbackImgData = canvas.toDataURL('image/png', 1.0);
                  const fallbackImgWidth = pageWidth - 40;
                  const fallbackImgHeight = (canvas.height * fallbackImgWidth) / canvas.width;
                  
                  pdf.addImage(fallbackImgData, 'PNG', 20, 30, fallbackImgWidth, fallbackImgHeight);
                  chartsCaptured++;
                }
                
              } catch (fallbackError) {
                console.error(`Fallback also failed for chart ${i + 1}:`, fallbackError);
              }
            }
          }
          
        } finally {
          document.body.removeChild(tempContainer);
        }
      }
      
      // Performance Metrics
      pdf.addPage();
      pdf.setFontSize(16);
      pdf.text('Performance Metrics', 20, 30);
      
      pdf.setFontSize(12);
      pdf.text(`Customer Satisfaction: ${analysisData.performanceMetrics.customerSatisfaction.toFixed(1)}%`, 20, 50);
      pdf.text(`Inventory Accuracy: ${analysisData.performanceMetrics.inventoryAccuracy.toFixed(1)}%`, 20, 60);
      pdf.text(`Avg. Delivery Time: ${analysisData.performanceMetrics.avgDeliveryTime.toFixed(1)} days`, 20, 70);
      pdf.text(`Profit Margin: ${analysisData.performanceMetrics.profitMargin.toFixed(1)}%`, 20, 80);
      
      // Add note about charts if they couldn't be captured
      if (chartsCaptured === 0) {
        pdf.setFontSize(10);
        pdf.text('Note: Charts could not be generated due to browser compatibility.', 20, 100);
        pdf.text('Please use the Excel export for complete data.', 20, 110);
      }
      
      // Save the PDF
      const filename = chartsCaptured > 0 
        ? `analysis-report-${timeRange}-${new Date().toISOString().split('T')[0]}.pdf`
        : `analysis-report-${timeRange}-${new Date().toISOString().split('T')[0]}-simple.pdf`;
      
      pdf.save(filename);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      
      // Ultimate fallback: create a simple PDF with just text data
      try {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        
        pdf.setFontSize(20);
        pdf.text('Business Analysis Report', pageWidth / 2, 20, { align: 'center' });
        pdf.setFontSize(12);
        pdf.text(`Time Range: ${timeRange}`, pageWidth / 2, 30, { align: 'center' });
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, 40, { align: 'center' });
        
        pdf.setFontSize(16);
        pdf.text('Key Metrics', 20, 60);
        
        pdf.setFontSize(12);
        pdf.text(`Total Revenue: ₹${analysisData.stats.totalRevenue.toLocaleString()}`, 20, 75);
        pdf.text(`Total Profit: ₹${analysisData.stats.totalProfit.toLocaleString()}`, 20, 85);
        pdf.text(`Total Customers: ${analysisData.stats.totalCustomers}`, 20, 95);
        pdf.text(`Total Orders: ${analysisData.stats.totalOrders}`, 20, 105);
        pdf.text(`Avg Order Value: ₹${analysisData.stats.avgOrderValue.toFixed(2)}`, 20, 115);
        pdf.text(`Growth Rate: ${analysisData.stats.growthRate.toFixed(1)}%`, 20, 125);
        
        pdf.addPage();
        pdf.setFontSize(16);
        pdf.text('Performance Metrics', 20, 30);
        
        pdf.setFontSize(12);
        pdf.text(`Customer Satisfaction: ${analysisData.performanceMetrics.customerSatisfaction.toFixed(1)}%`, 20, 50);
        pdf.text(`Inventory Accuracy: ${analysisData.performanceMetrics.inventoryAccuracy.toFixed(1)}%`, 20, 60);
        pdf.text(`Avg. Delivery Time: ${analysisData.performanceMetrics.avgDeliveryTime.toFixed(1)} days`, 20, 70);
        pdf.text(`Profit Margin: ${analysisData.performanceMetrics.profitMargin.toFixed(1)}%`, 20, 80);
        
        pdf.setFontSize(10);
        pdf.text('Note: Charts could not be generated due to browser compatibility.', 20, 100);
        pdf.text('Please use the Excel export for complete data.', 20, 110);
        
        pdf.save(`analysis-report-${timeRange}-${new Date().toISOString().split('T')[0]}-simple.pdf`);
        
      } catch (fallbackError) {
        console.error('Fallback PDF generation also failed:', fallbackError);
        alert('Unable to generate PDF. Please try Excel export instead.');
      }
    } finally {
      setExporting(false);
    }
  };

  const exportToExcel = () => {
    if (!analysisData) return;
    
    setExporting(true);
    try {
      const wb = XLSX.utils.book_new();
      
      // Summary Sheet
      const summaryData = [
        ['Metric', 'Value'],
        ['Total Revenue', analysisData.stats.totalRevenue],
        ['Total Profit', analysisData.stats.totalProfit],
        ['Total Customers', analysisData.stats.totalCustomers],
        ['Total Orders', analysisData.stats.totalOrders],
        ['Average Order Value', analysisData.stats.avgOrderValue],
        ['Growth Rate (%)', analysisData.stats.growthRate],
        ['Customer Satisfaction (%)', analysisData.performanceMetrics.customerSatisfaction],
        ['Inventory Accuracy (%)', analysisData.performanceMetrics.inventoryAccuracy],
        ['Average Delivery Time (days)', analysisData.performanceMetrics.avgDeliveryTime],
        ['Profit Margin (%)', analysisData.performanceMetrics.profitMargin]
      ];
      
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
      
      // Revenue Data Sheet
      const revenueData = [
        ['Month', 'Revenue', 'Expenses', 'Profit'],
        ...analysisData.revenueData.map(item => [
          item.month,
          item.revenue,
          item.expenses,
          item.profit
        ])
      ];
      
      const revenueWs = XLSX.utils.aoa_to_sheet(revenueData);
      XLSX.utils.book_append_sheet(wb, revenueWs, 'Revenue Trend');
      
      // Sales Data Sheet
      const salesData = [
        ['Product', 'Units Sold', 'Revenue'],
        ...analysisData.salesData.map(item => [
          item.name,
          item.sales,
          item.revenue
        ])
      ];
      
      const salesWs = XLSX.utils.aoa_to_sheet(salesData);
      XLSX.utils.book_append_sheet(wb, salesWs, 'Product Sales');
      
      // Category Data Sheet
      const categoryData = [
        ['Category', 'Market Share (%)'],
        ...analysisData.categoryData.map(item => [
          item.name,
          item.value
        ])
      ];
      
      const categoryWs = XLSX.utils.aoa_to_sheet(categoryData);
      XLSX.utils.book_append_sheet(wb, categoryWs, 'Category Analysis');
      
      // Customer Data Sheet
      const customerData = [
        ['Customer', 'Visits', 'Total Spent', 'Avg per Visit'],
        ...analysisData.customerData.map(item => [
          item.name,
          item.visits,
          item.spent,
          item.spent / item.visits
        ])
      ];
      
      const customerWs = XLSX.utils.aoa_to_sheet(customerData);
      XLSX.utils.book_append_sheet(wb, customerWs, 'Customer Analytics');
      
      // Save the Excel file
      XLSX.writeFile(wb, `analysis-report-${timeRange}-${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error generating Excel:', error);
    } finally {
      setExporting(false);
    }
  };

  // Debug function to test chart capture
  const debugChartCapture = async () => {
    if (!chartsRef.current) return;
    
    console.log('Starting debug chart capture...');
    
    try {
      // Create a simple test
      const charts = chartsRef.current.querySelectorAll('.chart-container');
      console.log(`Found ${charts.length} chart containers`);
      
      for (let i = 0; i < charts.length; i++) {
        const chart = charts[i] as HTMLElement;
        console.log(`Processing chart ${i + 1}:`, chart);
        
        try {
          // Try to capture this chart
          const canvas = await html2canvas(chart, {
            scale: 1,
            backgroundColor: '#ffffff',
            logging: true,
            useCORS: true,
            allowTaint: true
          });
          
          console.log(`Chart ${i + 1} captured successfully`);
          console.log(`Canvas dimensions: ${canvas.width}x${canvas.height}`);
          
          // Create a test image to see if it works
          const testImg = canvas.toDataURL('image/png');
          console.log(`Image data length: ${testImg.length}`);
          
          // Create a download link for testing
          const link = document.createElement('a');
          link.download = `debug-chart-${i + 1}.png`;
          link.href = testImg;
          link.click();
          
        } catch (error) {
          console.error(`Failed to capture chart ${i + 1}:`, error);
        }
      }
      
    } catch (error) {
      console.error('Debug failed:', error);
    }
  };

  const getTrendIcon = (value: number) => {
    return value >= 0 ? TrendingUp : TrendingDown;
  };

  const getTrendColor = (value: number) => {
    return value >= 0 ? "text-green-600" : "text-red-600";
  };

  const getPerformanceBadge = (value: number, type: string) => {
    if (type === 'satisfaction') {
      if (value >= 90) return { variant: "bg-green-100 text-green-800 border-green-200", label: "Excellent" };
      if (value >= 80) return { variant: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Good" };
      return { variant: "bg-red-100 text-red-800 border-red-200", label: "Poor" };
    }
    if (type === 'accuracy') {
      if (value >= 95) return { variant: "bg-green-100 text-green-800 border-green-200", label: "Optimal" };
      if (value >= 85) return { variant: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Good" };
      return { variant: "bg-red-100 text-red-800 border-red-200", label: "Needs Improvement" };
    }
    if (type === 'delivery') {
      if (value <= 2) return { variant: "bg-green-100 text-green-800 border-green-200", label: "Excellent" };
      if (value <= 3) return { variant: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Good" };
      return { variant: "bg-red-100 text-red-800 border-red-200", label: "Slow" };
    }
    if (type === 'margin') {
      if (value >= 20) return { variant: "bg-green-100 text-green-800 border-green-200", label: "Excellent" };
      if (value >= 15) return { variant: "bg-green-100 text-green-800 border-green-200", label: "Healthy" };
      if (value >= 10) return { variant: "bg-yellow-100 text-yellow-800 border-yellow-200", label: "Fair" };
      return { variant: "bg-red-100 text-red-800 border-red-200", label: "Low" };
    }
    return { variant: "bg-gray-100 text-gray-800 border-gray-200", label: "Unknown" };
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Analysis</h1>
              <p className="text-muted-foreground">Business analytics and insights</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                  <div className="h-4 bg-gray-200 rounded w-4"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-24"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!analysisData) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Analysis</h1>
              <p className="text-muted-foreground">Business analytics and insights</p>
            </div>
          </div>
          <Card className="border-border">
            <CardContent className="flex items-center justify-center h-64">
              <div className="text-center">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No data available</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  const { stats, revenueData, salesData, categoryData, customerData, performanceMetrics } = analysisData;

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Analysis</h1>
            <p className="text-muted-foreground">Business analytics and insights</p>
          </div>
          <div className="flex gap-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1month">Last Month</SelectItem>
                <SelectItem value="3months">3 Months</SelectItem>
                <SelectItem value="6months">6 Months</SelectItem>
                <SelectItem value="1year">1 Year</SelectItem>
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={exporting}>
                  <Download className="mr-2 h-4 w-4" />
                  {exporting ? 'Exporting...' : 'Export Report'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={exportToExcel} disabled={exporting}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Export as Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                ₹{(stats.totalRevenue / 1000).toFixed(0)}K
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {React.createElement(getTrendIcon(stats.growthRate), { className: `mr-1 h-3 w-3 ${getTrendColor(stats.growthRate)}` })}
                <span className={getTrendColor(stats.growthRate)}>
                  {stats.growthRate >= 0 ? '+' : ''}{stats.growthRate.toFixed(1)}%
                </span>
                <span className="ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Profit
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                ₹{(stats.totalProfit / 1000).toFixed(0)}K
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {React.createElement(getTrendIcon(stats.growthRate * 0.8), { className: `mr-1 h-3 w-3 ${getTrendColor(stats.growthRate * 0.8)}` })}
                <span className={getTrendColor(stats.growthRate * 0.8)}>
                  +{(stats.growthRate * 0.8).toFixed(1)}%
                </span>
                <span className="ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Customers
              </CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stats.totalCustomers}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {React.createElement(getTrendIcon(stats.growthRate * 1.2), { className: `mr-1 h-3 w-3 ${getTrendColor(stats.growthRate * 1.2)}` })}
                <span className={getTrendColor(stats.growthRate * 1.2)}>
                  +{(stats.growthRate * 1.2).toFixed(1)}%
                </span>
                <span className="ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg Order Value
              </CardTitle>
              <IndianRupee className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                ₹{stats.avgOrderValue.toFixed(2)}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {React.createElement(getTrendIcon(-stats.growthRate * 0.2), { className: `mr-1 h-3 w-3 ${getTrendColor(-stats.growthRate * 0.2)}` })}
                <span className={getTrendColor(-stats.growthRate * 0.2)}>
                  {(-stats.growthRate * 0.2).toFixed(1)}%
                </span>
                <span className="ml-1">from last period</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div ref={chartsRef}>
          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-border chart-container">
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value, name) => [`₹${value}`, name === "revenue" ? "Revenue" : "Profit"]} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      strokeWidth={2}
                      dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-border chart-container">
              <CardHeader>
                <CardTitle>Sales by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, "Market Share"]} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-border chart-container">
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`₹${value}`, "Revenue"]} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-border chart-container">
              <CardHeader>
                <CardTitle>Customer Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {customerData.map((customer, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-none flex items-center justify-center">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-foreground">{customer.name}</div>
                          <div className="text-sm text-muted-foreground">{customer.visits} visits</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-foreground">₹{customer.spent.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">
                          ₹{(customer.spent / customer.visits).toFixed(2)}/visit
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Performance Metrics */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{performanceMetrics.customerSatisfaction.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Customer Satisfaction</div>
                <Badge className={getPerformanceBadge(performanceMetrics.customerSatisfaction, 'satisfaction').variant + " mt-1"}>
                  {getPerformanceBadge(performanceMetrics.customerSatisfaction, 'satisfaction').label}
                </Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{performanceMetrics.inventoryAccuracy.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Inventory Accuracy</div>
                <Badge className={getPerformanceBadge(performanceMetrics.inventoryAccuracy, 'accuracy').variant + " mt-1"}>
                  {getPerformanceBadge(performanceMetrics.inventoryAccuracy, 'accuracy').label}
                </Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{performanceMetrics.avgDeliveryTime.toFixed(1)} days</div>
                <div className="text-sm text-muted-foreground">Avg. Delivery Time</div>
                <Badge className={getPerformanceBadge(performanceMetrics.avgDeliveryTime, 'delivery').variant + " mt-1"}>
                  {getPerformanceBadge(performanceMetrics.avgDeliveryTime, 'delivery').label}
                </Badge>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{performanceMetrics.profitMargin.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Profit Margin</div>
                <Badge className={getPerformanceBadge(performanceMetrics.profitMargin, 'margin').variant + " mt-1"}>
                  {getPerformanceBadge(performanceMetrics.profitMargin, 'margin').label}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}