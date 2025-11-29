
import React, { useState } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { useData } from '../contexts/DataContext';
import { Estimate, EstimateCategory, EstimateItem, EstimateSubItem, Project, CompanyId } from '../types';
import { ChevronDown, ChevronRight, Plus, Calculator, DollarSign, CheckCircle, FileText, Download, Layers, Printer, Settings, X, FileSpreadsheet, Eye, Trash2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Internal Row Interface for PDF Table
interface PdfRow {
    ref: string;
    description: string;
    type: string;
    qty: string | number;
    uom: string;
    unitCost: string;
    totalCost?: string;
    totalEx?: string;
    markup?: string;
    tax?: string;
    totalInc?: string;
    isCategory?: boolean;
    isSubItem?: boolean;
    isParent?: boolean;
}

export const Estimating: React.FC = () => {
    const { selectedProjectId, selectedCompany, getConfig } = useCompany();
    const { state, actions } = useData();

    const [expandedCats, setExpandedCats] = useState<string[]>([]);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    // Get current project's estimate
    const estimate = state.estimates.find(e => e.projectId === selectedProjectId);
    const project = state.projects.find(p => p.id === selectedProjectId);

    // Helpers to toggle expansion
    const toggleCat = (id: string) => {
        setExpandedCats(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
    };

    if (selectedProjectId === 'all' || !project) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6 text-slate-500">
                    <Calculator size={32} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Select a Project</h2>
                <p className="text-slate-400 max-w-md">Please select a specific project from the top navigation to view or create its cost estimate.</p>
            </div>
        );
    }

    if (!estimate) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6 text-slate-500">
                    <DollarSign size={32} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">No Estimate Found</h2>
                <p className="text-slate-400 max-w-md mb-8">This project does not have an active estimate yet.</p>
                <button 
                    onClick={() => actions.estimates.create(project.id, selectedCompany === CompanyId.ALL ? CompanyId.FITOUTS : selectedCompany)}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition"
                >
                    Create New Estimate
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-end flex-shrink-0">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-white">Estimating</h1>
                    <div className="flex items-center gap-4 mt-1 text-sm">
                         <span className="text-slate-400">Project: <span className="text-white font-medium">{project.name}</span></span>
                         <span className="text-slate-400">Total: <span className="text-emerald-400 font-bold font-mono">${estimate.quoteTotal.toLocaleString()}</span></span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => actions.estimates.addCategory(estimate.id)}
                        className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-sm font-medium flex items-center gap-2"
                    >
                        <Layers size={16} /> Add Category
                    </button>
                    <button 
                        onClick={() => setIsExportModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-blue-600/10 text-blue-400 border border-blue-500/20 hover:bg-blue-600/20 text-sm font-bold flex items-center gap-2"
                    >
                        <Download size={16} /> Export
                    </button>
                </div>
            </div>

            {/* Estimate Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar glass-card rounded-2xl border border-white/5 bg-[#0f121a]">
                 {/* Table Header */}
                 <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-white/5 text-xs font-bold uppercase tracking-wider text-slate-500 bg-[#1e2024] sticky top-0 z-10">
                     <div className="col-span-4 md:col-span-5">Description</div>
                     <div className="col-span-2 md:col-span-1 text-center">Type</div>
                     <div className="col-span-2 md:col-span-1 text-center">Qty</div>
                     <div className="col-span-2 md:col-span-1 text-right">Unit Cost</div>
                     <div className="col-span-2 md:col-span-1 text-center">Markup</div>
                     <div className="col-span-2 md:col-span-1 text-right">Tax</div>
                     <div className="col-span-2 md:col-span-2 text-right">Total (Inc)</div>
                 </div>

                 {/* Categories Map */}
                 <div className="divide-y divide-white/5">
                    {estimate.categories.map((cat) => (
                        <div key={cat.id}>
                            {/* Category Header */}
                            <div className="bg-white/[0.02] hover:bg-white/5 transition flex items-center justify-between px-4 py-3 group">
                                <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => toggleCat(cat.id)}>
                                    {expandedCats.includes(cat.id) ? <ChevronDown size={16} className="text-slate-400"/> : <ChevronRight size={16} className="text-slate-400"/>}
                                    <input 
                                        className="bg-transparent border-none text-sm font-bold text-white focus:ring-0 w-full"
                                        value={cat.title}
                                        onChange={(e) => actions.estimates.updateCategory(estimate.id, cat.id, e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition">
                                     <button onClick={() => actions.estimates.addItem(estimate.id, cat.id)} className="p-1.5 rounded bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"><Plus size={14}/></button>
                                     <button onClick={() => actions.estimates.deleteCategory(estimate.id, cat.id)} className="p-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={14}/></button>
                                </div>
                            </div>
                            
                            {/* Items */}
                            {expandedCats.includes(cat.id) && (
                                <div className="bg-[#0f121a]">
                                    {cat.items.map(item => {
                                        const total = (item.unitCost * item.qty * (1 + item.markupPercent/100) * (1 + item.taxPercent/100));
                                        return (
                                            <div key={item.id} className="grid grid-cols-12 gap-4 px-6 py-3 text-sm border-b border-white/5 hover:bg-white/[0.02] group items-center">
                                                <div className="col-span-4 md:col-span-5 flex items-center gap-2">
                                                    <input 
                                                        className="bg-transparent w-full text-slate-300 focus:text-white outline-none" 
                                                        value={item.description}
                                                        onChange={(e) => actions.estimates.updateItem(estimate.id, cat.id, item.id, { description: e.target.value })}
                                                    />
                                                </div>
                                                <div className="col-span-2 md:col-span-1 text-center">
                                                    <select 
                                                        className="bg-transparent text-xs text-slate-400 outline-none cursor-pointer"
                                                        value={item.type}
                                                        onChange={(e) => actions.estimates.updateItem(estimate.id, cat.id, item.id, { type: e.target.value as any })}
                                                    >
                                                        {['Material', 'Labour', 'Subcontract', 'Equipment', 'Assembly'].map(t => <option key={t} value={t} className="bg-slate-900">{t}</option>)}
                                                    </select>
                                                </div>
                                                <div className="col-span-2 md:col-span-1 flex items-center gap-1 justify-center">
                                                    <input 
                                                        type="number"
                                                        className="bg-transparent w-12 text-center text-slate-300 outline-none bg-white/5 rounded px-1"
                                                        value={item.qty}
                                                        onChange={(e) => actions.estimates.updateItem(estimate.id, cat.id, item.id, { qty: Number(e.target.value) })}
                                                    />
                                                    <span className="text-[10px] text-slate-500">{item.uom}</span>
                                                </div>
                                                <div className="col-span-2 md:col-span-1 text-right">
                                                    <input 
                                                        type="number"
                                                        className="bg-transparent w-20 text-right text-slate-300 outline-none"
                                                        value={item.unitCost}
                                                        onChange={(e) => actions.estimates.updateItem(estimate.id, cat.id, item.id, { unitCost: Number(e.target.value) })}
                                                    />
                                                </div>
                                                <div className="col-span-2 md:col-span-1 text-center text-xs text-slate-500">
                                                    {item.markupPercent}%
                                                </div>
                                                <div className="col-span-2 md:col-span-1 text-right text-xs text-slate-500">
                                                    {item.taxPercent}%
                                                </div>
                                                <div className="col-span-2 md:col-span-2 text-right font-mono text-emerald-400">
                                                    ${total.toFixed(2)}
                                                </div>
                                            </div>
                                        )
                                    })}
                                    {cat.items.length === 0 && (
                                        <div className="px-6 py-3 text-xs text-slate-500 italic">No items in this category.</div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                 </div>
            </div>

            {isExportModalOpen && project && (
                <ExportModal 
                    isOpen={isExportModalOpen} 
                    onClose={() => setIsExportModalOpen(false)} 
                    estimate={estimate} 
                    project={project} 
                />
            )}
        </div>
    );
};

// --- Export Modal ---
const ExportModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    estimate: Estimate;
    project: Project;
}> = ({ isOpen, onClose, estimate, project }) => {
    const [config, setConfig] = useState({
        showUnitCost: false,
        showTotalCost: false,
        showMarkup: false,
        showTax: true,
        showSubItems: false,
    });

    const applyPreset = (mode: 'client' | 'internal') => {
        if (mode === 'client') {
            setConfig({
                showUnitCost: false,
                showTotalCost: false,
                showMarkup: false,
                showTax: true,
                showSubItems: false,
            });
        } else {
            setConfig({
                showUnitCost: true,
                showTotalCost: true,
                showMarkup: true,
                showTax: true,
                showSubItems: true,
            });
        }
    };

    const handleExportCSV = () => {
        const headers = ['Category', 'Ref', 'Description', 'Type', 'Qty', 'UOM', 'Unit Cost', 'Total Cost', 'Markup %', 'GST', 'Total Inc'];
        const rows: string[] = [];
        rows.push(headers.join(','));

        estimate.categories.forEach((cat, catIndex) => {
            cat.items.forEach((item, itemIndex) => {
                const ref = `${catIndex + 1}.${itemIndex + 1}`;
                
                const totalCost = item.unitCost * item.qty;
                const markupAmount = totalCost * (item.markupPercent / 100);
                const priceEx = totalCost + markupAmount;
                const tax = priceEx * (item.taxPercent / 100);
                const priceInc = priceEx + tax;

                const escape = (str: string) => `"${str.replace(/"/g, '""')}"`;

                const row = [
                    escape(cat.title),
                    ref,
                    escape(item.description),
                    item.type,
                    item.qty,
                    item.uom,
                    item.unitCost.toFixed(2),
                    totalCost.toFixed(2),
                    `${item.markupPercent}%`,
                    tax.toFixed(2),
                    priceInc.toFixed(2)
                ];
                rows.push(row.join(','));

                if (item.subItems && item.subItems.length > 0) {
                    item.subItems.forEach((sub) => {
                        const subTotal = sub.unitCost * sub.qty;
                        const subRow = [
                            escape(cat.title),
                            '', 
                            escape(`   -> ${sub.description}`),
                            sub.type,
                            sub.qty,
                            sub.uom,
                            sub.unitCost.toFixed(2),
                            subTotal.toFixed(2),
                            '-', '-', '-'
                        ];
                        rows.push(subRow.join(','));
                    });
                }
            });
        });

        const csvContent = "data:text/csv;charset=utf-8," + rows.join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${project.projectCode}_Internal_Estimate.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        onClose();
    };

    const handleExportInternalPDF = () => {
        const doc = new jsPDF({ orientation: 'landscape' });
        
        const COLOR_HEADER_BG = '#0f172a';
        const COLOR_ACCENT_BLUE = '#3b82f6'; 
        const COLOR_ACCENT_GREEN = '#10b981';

        doc.setFontSize(18);
        doc.text(`INTERNAL ESTIMATE BREAKDOWN - ${project.name}`, 14, 20);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Project: ${project.projectCode} | Client: ${project.client || 'N/A'} | Date: ${new Date().toLocaleDateString()}`, 14, 28);

        const tableBody: PdfRow[] = [];

        estimate.categories.forEach((cat, catIndex) => {
            tableBody.push({
                ref: `${catIndex + 1}`,
                description: cat.title.toUpperCase(),
                type: '', qty: '', uom: '', unitCost: '', totalCost: '', markup: '', tax: '', totalInc: '',
                isCategory: true
            });

            cat.items.forEach((item, itemIndex) => {
                const totalCost = item.unitCost * item.qty;
                const markupAmount = totalCost * (item.markupPercent / 100);
                const priceEx = totalCost + markupAmount;
                const tax = priceEx * (item.taxPercent / 100);
                const priceInc = priceEx + tax;

                tableBody.push({
                    ref: `${catIndex + 1}.${itemIndex + 1}`,
                    description: item.description,
                    type: item.type,
                    qty: item.qty,
                    uom: item.uom,
                    unitCost: `$${item.unitCost.toFixed(2)}`,
                    totalCost: `$${totalCost.toFixed(2)}`,
                    markup: `${item.markupPercent}%`,
                    tax: `$${tax.toFixed(2)}`,
                    totalInc: `$${priceInc.toFixed(2)}`,
                    isParent: !!(item.subItems && item.subItems.length > 0)
                });

                if (item.subItems && item.subItems.length > 0) {
                    item.subItems.forEach((sub) => {
                        const subTotal = sub.unitCost * sub.qty;
                        tableBody.push({
                            ref: '',
                            description: `   ↳ ${sub.description}`,
                            type: sub.type,
                            qty: sub.qty,
                            uom: sub.uom,
                            unitCost: `$${sub.unitCost.toFixed(2)}`,
                            totalCost: `$${subTotal.toFixed(2)}`,
                            markup: '-',
                            tax: '-',
                            totalInc: '-',
                            isSubItem: true
                        });
                    });
                }
            });
        });

        autoTable(doc, {
            startY: 35,
            columns: [
                { header: 'Ref', dataKey: 'ref' },
                { header: 'Description', dataKey: 'description' },
                { header: 'Type', dataKey: 'type' },
                { header: 'Qty', dataKey: 'qty' },
                { header: 'UOM', dataKey: 'uom' },
                { header: 'Unit Cost', dataKey: 'unitCost' },
                { header: 'Total Cost', dataKey: 'totalCost' },
                { header: 'Markup', dataKey: 'markup' },
                { header: 'GST', dataKey: 'tax' },
                { header: 'Total Inc', dataKey: 'totalInc' }
            ],
            body: tableBody,
            theme: 'grid',
            styles: { fontSize: 8, cellPadding: 2, overflow: 'linebreak' },
            headStyles: { fillColor: COLOR_HEADER_BG, textColor: '#ffffff', fontStyle: 'bold' },
            columnStyles: {
                ref: { cellWidth: 12, fontStyle: 'bold' },
                description: { cellWidth: 'auto' },
                unitCost: { halign: 'right' },
                totalCost: { halign: 'right' },
                markup: { halign: 'center', textColor: COLOR_ACCENT_BLUE },
                tax: { halign: 'right' },
                totalInc: { halign: 'right', fontStyle: 'bold', textColor: COLOR_ACCENT_GREEN }
            },
            didParseCell: (data) => {
                const rowRaw = data.row.raw as PdfRow;
                if (rowRaw.isCategory) {
                    data.cell.styles.fillColor = '#f1f5f9'; 
                    data.cell.styles.fontStyle = 'bold';
                    data.cell.styles.fontSize = 9;
                    if (data.column.dataKey === 'description') data.cell.colSpan = 9;
                }
                if (rowRaw.isSubItem) {
                    data.cell.styles.textColor = '#64748b'; 
                    data.cell.styles.fontSize = 7;
                    if (data.column.dataKey === 'description') data.cell.styles.fontStyle = 'italic';
                }
                if (rowRaw.isParent) {
                    if (data.column.dataKey === 'description') data.cell.styles.fontStyle = 'bold';
                }
            }
        });

        doc.save(`${project.projectCode}_Internal_Estimate.pdf`);
        onClose();
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        
        const COLOR_HEADER_BG = '#000000'; 
        const COLOR_ACCENT = '#FFC20E'; 
        const COLOR_ROW_ALT = '#faf9f5'; 
        const COLOR_TEXT = '#111827'; 
        const COLOR_CAT_BG = '#f8f4df'; 
        
        const setFont = (style: 'normal' | 'bold' = 'normal', size: number = 10, color: string = COLOR_TEXT) => {
            doc.setFont("helvetica", style);
            doc.setFontSize(size);
            doc.setTextColor(color);
        };

        // 1. COVER PAGE
        doc.setFillColor('#FFFFFF');
        doc.rect(0, 0, pageWidth, pageHeight, 'F');

        doc.setFillColor(COLOR_HEADER_BG);
        doc.rect(0, 0, pageWidth, 35, 'F');
        setFont('bold', 20, '#FFFFFF');
        doc.text("functionco.", 20, 22);
        setFont('normal', 10, COLOR_ACCENT);
        doc.text("Estimate Proposal", pageWidth - 20, 22, { align: "right" });

        const titleY = 80;
        setFont('bold', 32, COLOR_TEXT);
        doc.text("ESTIMATE", pageWidth / 2, titleY, { align: 'center' });
        setFont('normal', 14, '#666666');
        doc.text(project.projectCode, pageWidth / 2, titleY + 10, { align: 'center' });

        const boxY = 120;
        const boxWidth = 140;
        const boxX = (pageWidth - boxWidth) / 2;
        doc.setDrawColor(COLOR_ACCENT);
        doc.setLineWidth(1);
        doc.rect(boxX, boxY, boxWidth, 60);

        setFont('bold', 10, COLOR_TEXT);
        doc.text("PREPARED FOR:", boxX + 10, boxY + 15);
        setFont('normal', 12, COLOR_TEXT);
        doc.text(project.client || "Client Name", boxX + 10, boxY + 22);
        
        setFont('bold', 10, COLOR_TEXT);
        doc.text("PROJECT:", boxX + 70, boxY + 15);
        setFont('normal', 12, COLOR_TEXT);
        doc.text(project.name, boxX + 70, boxY + 22);
        doc.text((project.location || "").split(',')[0], boxX + 70, boxY + 28);

        setFont('bold', 10, COLOR_TEXT);
        doc.text("DATE:", boxX + 10, boxY + 45);
        setFont('normal', 12, COLOR_TEXT);
        doc.text(new Date().toLocaleDateString(), boxX + 10, boxY + 52);

        doc.setFillColor(COLOR_HEADER_BG);
        doc.rect(0, pageHeight - 20, pageWidth, 20, 'F');
        setFont('bold', 9, COLOR_ACCENT);
        doc.text("www.functionco.com.au", pageWidth / 2, pageHeight - 9, { align: "center" });

        // 2. LETTER
        doc.addPage();
        doc.setFillColor(COLOR_HEADER_BG);
        doc.rect(0, 0, pageWidth, 25, 'F');
        setFont('bold', 12, '#FFFFFF');
        doc.text("Executive Summary", 20, 16);

        setFont('normal', 10, COLOR_TEXT);
        doc.text(`Dear ${project.client || 'Client'},

We are pleased to submit this detailed cost estimate for ${project.name}.

This proposal outlines the scope of works, material selections, and labour requirements.

Sincerely,
Functionco Management`, 20, 50, { maxWidth: pageWidth - 40, lineHeightFactor: 1.6 });

        // 3. COST BREAKDOWN
        doc.addPage();
        doc.setFillColor(COLOR_HEADER_BG);
        doc.rect(0, 0, pageWidth, 25, 'F');
        setFont('bold', 12, '#FFFFFF');
        doc.text("Cost Breakdown", 20, 16);
        setFont('normal', 10, COLOR_ACCENT);
        doc.text(project.projectCode, pageWidth - 20, 16, { align: "right" });

        let currentY = 40;
        let grandTotalEx = 0;
        let grandTotalTax = 0;

        estimate.categories.forEach((cat, catIndex) => {
            if (currentY > pageHeight - 40) {
                doc.addPage();
                doc.setFillColor(COLOR_HEADER_BG);
                doc.rect(0, 0, pageWidth, 25, 'F');
                setFont('bold', 12, '#FFFFFF');
                doc.text("Cost Breakdown (Cont.)", 20, 16);
                currentY = 40;
            }

            let catTotalEx = 0;
            const tableRows: any[] = [];

            cat.items.forEach((item, itemIndex) => {
                const cost = item.unitCost; 
                const markupAmount = cost * (item.markupPercent / 100);
                const unitSellingPrice = cost + markupAmount; 
                const totalSellingPrice = unitSellingPrice * item.qty;
                catTotalEx += totalSellingPrice;

                const totalCost = item.unitCost * item.qty;
                const markup = totalCost * (item.markupPercent / 100);
                const ex = totalCost + markup;
                const tax = ex * (item.taxPercent / 100);
                grandTotalEx += ex;
                grandTotalTax += tax;

                tableRows.push({
                    ref: `${catIndex + 1}.${itemIndex + 1}`,
                    description: item.description,
                    qty: item.qty,
                    uom: item.uom,
                    unitCost: `$${unitSellingPrice.toFixed(2)}`,
                    totalEx: `$${totalSellingPrice.toFixed(2)}`
                });
            });

            doc.setFillColor(COLOR_CAT_BG);
            doc.rect(14, currentY, pageWidth - 28, 8, 'F');
            setFont('bold', 10, COLOR_TEXT);
            doc.text(`${catIndex + 1}. ${cat.title.toUpperCase()}`, 16, currentY + 5.5);
            doc.text(`$${catTotalEx.toLocaleString(undefined, {minimumFractionDigits: 2})}`, pageWidth - 16, currentY + 5.5, { align: "right" });

            currentY += 8; 

            autoTable(doc, {
                startY: currentY,
                columns: [
                    { header: 'Ref', dataKey: 'ref' },
                    { header: 'Description', dataKey: 'description' },
                    { header: 'Quantity', dataKey: 'qty' },
                    { header: 'UOM', dataKey: 'uom' },
                    { header: 'Unit Costs', dataKey: 'unitCost' },
                    { header: 'Price (Excl. GST)', dataKey: 'totalEx' },
                ],
                body: tableRows,
                theme: 'plain',
                styles: { 
                    font: 'helvetica', 
                    fontSize: 8, 
                    cellPadding: 1.5, 
                    textColor: COLOR_TEXT,
                    lineColor: [230, 230, 230],
                    lineWidth: 0.1,
                    overflow: 'linebreak',
                },
                headStyles: {
                    fillColor: COLOR_HEADER_BG,
                    textColor: COLOR_ACCENT,
                    fontStyle: 'bold',
                    halign: 'left',
                },
                alternateRowStyles: {
                    fillColor: COLOR_ROW_ALT,
                },
                columnStyles: {
                    ref: { cellWidth: 10, fontStyle: 'bold' },
                    description: { cellWidth: 'auto' },
                    qty: { halign: 'center', cellWidth: 15 },
                    uom: { halign: 'center', cellWidth: 15 },
                    unitCost: { halign: 'right', cellWidth: 25 },
                    totalEx: { halign: 'right', cellWidth: 30, fontStyle: 'bold' },
                },
                margin: { top: 30, left: 14, right: 14 },
            });

            currentY = (doc as any).lastAutoTable.finalY + 10;
        });

        // 4. FINANCIAL SUMMARY
        if (currentY > pageHeight - 60) {
            doc.addPage();
            doc.setFillColor(COLOR_HEADER_BG);
            doc.rect(0, 0, pageWidth, 25, 'F');
            currentY = 40;
        }
        
        const summaryY = currentY + 10;
        const rightAlignX = pageWidth - 20;
        const labelX = rightAlignX - 60;

        doc.setFillColor(COLOR_ROW_ALT);
        doc.rect(labelX - 5, summaryY - 5, 70, 35, 'F');

        setFont('normal', 10, COLOR_TEXT);
        doc.text("Subtotal (Ex GST)", labelX, summaryY + 5);
        setFont('bold', 10, COLOR_TEXT);
        doc.text(`$${grandTotalEx.toLocaleString(undefined, {minimumFractionDigits: 2})}`, rightAlignX, summaryY + 5, { align: "right" });

        setFont('normal', 10, COLOR_TEXT);
        doc.text("GST (10%)", labelX, summaryY + 12);
        setFont('bold', 10, COLOR_TEXT);
        doc.text(`$${grandTotalTax.toLocaleString(undefined, {minimumFractionDigits: 2})}`, rightAlignX, summaryY + 12, { align: "right" });

        doc.setDrawColor(COLOR_HEADER_BG);
        doc.setLineWidth(0.5);
        doc.line(labelX, summaryY + 16, rightAlignX, summaryY + 16);

        setFont('bold', 12, COLOR_TEXT);
        doc.text("Total Quote", labelX, summaryY + 22);
        doc.setTextColor(COLOR_HEADER_BG); 
        doc.text(`$${(grandTotalEx + grandTotalTax).toLocaleString(undefined, {minimumFractionDigits: 2})}`, rightAlignX, summaryY + 22, { align: "right" });

        doc.save(`${project.projectCode}_Quote.pdf`);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="w-full max-w-lg rounded-3xl bg-[#0f121a] border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.7)] p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Export Estimate</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20}/></button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                    <button onClick={() => applyPreset('client')} className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition text-left group">
                        <div className="flex items-center gap-2 text-blue-400 font-bold text-sm mb-1 group-hover:text-blue-300"><FileText size={16}/> Client Quote</div>
                        <p className="text-xs text-slate-400">Professional proposal (No markup shown).</p>
                    </button>
                    <button onClick={handleExportInternalPDF} className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 transition text-left group">
                         <div className="flex items-center gap-2 text-purple-400 font-bold text-sm mb-1 group-hover:text-purple-300"><Eye size={16}/> Internal View</div>
                        <p className="text-xs text-slate-400">Full detailed breakdown with sub-items.</p>
                    </button>
                </div>

                <div className="space-y-3 mb-8">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Column Visibility (Client Quote Only)</h3>
                    <label className="flex items-center justify-between p-3 rounded-lg bg-white/5 cursor-pointer hover:bg-white/10">
                        <span className="text-sm text-slate-300">Show Unit Cost</span>
                        <input type="checkbox" checked={config.showUnitCost} onChange={e => setConfig({...config, showUnitCost: e.target.checked})} className="accent-emerald-500 w-4 h-4" />
                    </label>
                    <label className="flex items-center justify-between p-3 rounded-lg bg-white/5 cursor-pointer hover:bg-white/10">
                        <span className="text-sm text-slate-300">Show Markup %</span>
                        <input type="checkbox" checked={config.showMarkup} onChange={e => setConfig({...config, showMarkup: e.target.checked})} className="accent-emerald-500 w-4 h-4" />
                    </label>
                </div>

                <div className="flex gap-3">
                    <button onClick={handleExportCSV} className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm flex items-center justify-center gap-2 transition">
                        <FileSpreadsheet size={16} /> CSV
                    </button>
                    <button onClick={handleExportPDF} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2">
                        <Printer size={16} /> Print Client PDF
                    </button>
                </div>
            </div>
        </div>
    );
};
