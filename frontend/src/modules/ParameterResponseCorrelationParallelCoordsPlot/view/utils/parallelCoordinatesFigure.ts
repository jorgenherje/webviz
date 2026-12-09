import type { Size2D } from "@lib/utils/geometry";
import type { Figure } from "@modules/_shared/Figure";
import { makeSubplots } from "@modules/_shared/Figure";
import type { RankedParameterData, ResponseData } from "@modules/_shared/rankParameter";

export class ParallelCoordinatesFigure {
    private _figure: Figure;

    private _wrapperDivSize: Size2D;

    constructor(wrapperDivSize: Size2D) {
        this._figure = makeSubplots({
            numRows: 1,
            numCols: 1,
            width: wrapperDivSize.width,
            height: wrapperDivSize.height,
            sharedXAxes: true,
            sharedYAxes: false,
            horizontalSpacing: 0.2,
            margin: {
                t: 20,
                r: 20,
                b: 20,
                l: 20,
            },
            showGrid: true,
        });
        this._figure.updateLayout({
            showlegend: false,
            font: {
                family: "Roboto, sans-serif",
                size: 12,
                color: "#333",
            },
        });

        this._wrapperDivSize = wrapperDivSize;
    }

    addPlot(
        responseData: ResponseData,
        rankedParameters: RankedParameterData[],
        options: {
            colorscale?: string;
            showColorScale?: boolean;
            lineColor?: string;
            highlightedRealization?: number | null;
        },
    ) {
        const { trace, dimensions } = createPlotParallelCoordinates(responseData, rankedParameters, options);
        this._figure.addTrace(trace, 1, 1);
        this._figure.updateSubplotTitle(`${responseData.displayName}`, 1, 1);
        const width = Math.max(this._wrapperDivSize.width, dimensions * 80 + 250);
        // The stable default uirevision would otherwise keep the previous brush state when the highlight changes
        this._figure.updateLayout({
            width: width,
            uirevision: `highlight-${options.highlightedRealization ?? "none"}`,
        });
    }

    makePlotData() {
        return this._figure.makeData();
    }

    makePlotLayout() {
        return this._figure.makeLayout();
    }
}

function createPlotParallelCoordinates(
    responseData: ResponseData,
    rankedParametersData: RankedParameterData[],
    options: {
        colorscale?: string;
        showColorScale?: boolean;
        lineColor?: string;
        highlightedRealization?: number | null;
    } = {},
): any {
    const { colorscale = "Viridis", showColorScale = true, lineColor, highlightedRealization = null } = options;
    const highlightedIndex =
        highlightedRealization === null ? -1 : responseData.realizations.indexOf(highlightedRealization);

    const parameterDimensions: any = [];

    rankedParametersData.forEach((param) => {
        parameterDimensions.push({
            label: param.ident.name,
            values: param.values,
        });
    });

    const responseDimension: any = {
        label: responseData.displayName,
        values: responseData.values,
    };
    if (highlightedIndex >= 0) {
        // Parcoords has no per-line styling. Brushing the highlighted value keeps it in its normal color, drawn on top
        // of the unselected lines, which are dimmed.
        responseDimension.constraintrange = makeHighlightRange(responseData.values, highlightedIndex);
    }

    const allDimensions = [responseDimension, ...parameterDimensions];

    let lineStyle: any = {};
    if (lineColor) {
        lineStyle.color = lineColor;
    } else {
        lineStyle = {
            color: responseData.values,
            colorscale: colorscale,
            showscale: showColorScale,
        };
    }
    const trace: any = {
        type: "parcoords",
        dimensions: allDimensions,
        domain: {
            x: [0.0, 1.0],
            y: [0.2, 0.9],
        },
        line: lineStyle,
        labelangle: 60,
        labelside: "bottom",
    };

    return { trace, dimensions: allDimensions.length };
}

/**
 * Range around the highlighted value, extending halfway to the nearest other values so the brush has a visible size
 * without catching neighboring realizations.
 */
function makeHighlightRange(values: number[], highlightedIndex: number): [number, number] {
    const value = values[highlightedIndex];
    let below = -Infinity;
    let above = Infinity;
    values.forEach((other, index) => {
        if (index === highlightedIndex) return;
        if (other < value) below = Math.max(below, other);
        else if (other > value) above = Math.min(above, other);
    });
    const margin = Math.max(Math.abs(value), 1) * 1e-6;
    const lower = Number.isFinite(below) ? value - (value - below) / 2 : value - margin;
    const upper = Number.isFinite(above) ? value + (above - value) / 2 : value + margin;
    return [Math.min(lower, value - margin), Math.max(upper, value + margin)];
}
