// 전역 변수
let txCount = 0;
let rxCount = 0;
let chart = null;

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', function() {
    // 초기 TX 주파수 입력 2개 추가
    addTxInput();
    addTxInput();
    
    // 초기 RX 대역 1개 추가
    addRxInput();
});

// TX 주파수 입력 추가
function addTxInput() {
    txCount++;
    const container = document.getElementById('tx-inputs');
    const div = document.createElement('div');
    div.className = 'frequency-input-group';
    div.id = `tx-${txCount}`;
    div.innerHTML = `
        <div>
            <label>주파수 ${txCount}</label>
            <input type="number" class="tx-freq" step="0.1" placeholder="예: 900" min="0">
        </div>
        <div>
            <label>대역폭 (MHz)</label>
            <input type="number" class="tx-bw" step="0.1" placeholder="예: 10" min="0">
        </div>
        <div>
            <label>단위</label>
            <select class="tx-unit">
                <option value="1">MHz</option>
                <option value="1000">GHz</option>
            </select>
        </div>
        <button type="button" class="remove-btn" onclick="removeTxInput('tx-${txCount}')">삭제</button>
    `;
    container.appendChild(div);
}

// RX 대역 입력 추가
function addRxInput() {
    rxCount++;
    const container = document.getElementById('rx-inputs');
    const div = document.createElement('div');
    div.className = 'frequency-input-group';
    div.id = `rx-${rxCount}`;
    div.innerHTML = `
        <div>
            <label>시작 주파수</label>
            <input type="number" class="rx-start" step="0.1" placeholder="예: 800" min="0">
        </div>
        <div>
            <label>종료 주파수</label>
            <input type="number" class="rx-end" step="0.1" placeholder="예: 850" min="0">
        </div>
        <div>
            <label>단위</label>
            <select class="rx-unit">
                <option value="1">MHz</option>
                <option value="1000">GHz</option>
            </select>
        </div>
        <button type="button" class="remove-btn" onclick="removeRxInput('rx-${rxCount}')">삭제</button>
    `;
    container.appendChild(div);
}

// TX 주파수 입력 삭제
function removeTxInput(id) {
    const element = document.getElementById(id);
    if (element) {
        element.remove();
    }
}

// RX 대역 입력 삭제
function removeRxInput(id) {
    const element = document.getElementById(id);
    if (element) {
        element.remove();
    }
}

// 초기화
function clearAll() {
    document.getElementById('tx-inputs').innerHTML = '';
    document.getElementById('rx-inputs').innerHTML = '';
    document.getElementById('results-section').style.display = 'none';
    document.getElementById('interference-results').innerHTML = '';
    document.getElementById('pim-details').innerHTML = '';
    
    txCount = 0;
    rxCount = 0;
    
    if (chart) {
        chart.destroy();
        chart = null;
    }
    
    // 초기 입력 다시 추가
    addTxInput();
    addTxInput();
    addRxInput();
}

// PIM 주파수 계산
function calculatePIM(frequencies, orders) {
    const pimResults = [];
    
    for (let order of orders) {
        for (let i = 0; i < frequencies.length; i++) {
            for (let j = i + 1; j < frequencies.length; j++) {
                const f1 = frequencies[i];
                const f2 = frequencies[j];
                
                if (order === 3) {
                    // 3차 PIM: 2f1 ± f2, 2f2 ± f1
                    pimResults.push({
                        frequency: 2 * f1 - f2,
                        order: 3,
                        formula: `2 × ${f1} - ${f2}`,
                        sources: [f1, f2]
                    });
                    pimResults.push({
                        frequency: 2 * f1 + f2,
                        order: 3,
                        formula: `2 × ${f1} + ${f2}`,
                        sources: [f1, f2]
                    });
                    pimResults.push({
                        frequency: 2 * f2 - f1,
                        order: 3,
                        formula: `2 × ${f2} - ${f1}`,
                        sources: [f2, f1]
                    });
                    pimResults.push({
                        frequency: 2 * f2 + f1,
                        order: 3,
                        formula: `2 × ${f2} + ${f1}`,
                        sources: [f2, f1]
                    });
                } else if (order === 5) {
                    // 5차 PIM: 3f1 ± 2f2, 3f2 ± 2f1
                    pimResults.push({
                        frequency: 3 * f1 - 2 * f2,
                        order: 5,
                        formula: `3 × ${f1} - 2 × ${f2}`,
                        sources: [f1, f2]
                    });
                    pimResults.push({
                        frequency: 3 * f1 + 2 * f2,
                        order: 5,
                        formula: `3 × ${f1} + 2 × ${f2}`,
                        sources: [f1, f2]
                    });
                    pimResults.push({
                        frequency: 3 * f2 - 2 * f1,
                        order: 5,
                        formula: `3 × ${f2} - 2 × ${f1}`,
                        sources: [f2, f1]
                    });
                    pimResults.push({
                        frequency: 3 * f2 + 2 * f1,
                        order: 5,
                        formula: `3 × ${f2} + 2 × ${f1}`,
                        sources: [f2, f1]
                    });
                } else if (order === 7) {
                    // 7차 PIM: 4f1 ± 3f2, 4f2 ± 3f1
                    pimResults.push({
                        frequency: 4 * f1 - 3 * f2,
                        order: 7,
                        formula: `4 × ${f1} - 3 × ${f2}`,
                        sources: [f1, f2]
                    });
                    pimResults.push({
                        frequency: 4 * f1 + 3 * f2,
                        order: 7,
                        formula: `4 × ${f1} + 3 × ${f2}`,
                        sources: [f1, f2]
                    });
                    pimResults.push({
                        frequency: 4 * f2 - 3 * f1,
                        order: 7,
                        formula: `4 × ${f2} - 3 × ${f1}`,
                        sources: [f2, f1]
                    });
                    pimResults.push({
                        frequency: 4 * f2 + 3 * f1,
                        order: 7,
                        formula: `4 × ${f2} + 3 × ${f1}`,
                        sources: [f2, f1]
                    });
                }
            }
        }
    }
    
    // 중복 제거 및 정렬
    const uniquePIM = [];
    const seen = new Set();
    
    for (let pim of pimResults) {
        const key = pim.frequency.toFixed(2);
        if (!seen.has(key)) {
            seen.add(key);
            uniquePIM.push(pim);
        }
    }
    
    return uniquePIM.sort((a, b) => a.frequency - b.frequency);
}

// 간섭 분석
function analyzeInterference(pimResults, txFrequencies, rxBands) {
    const txInterferences = [];
    const rxInterferences = [];
    
    // TX 대역 간섭 분석
    for (let pim of pimResults) {
        for (let i = 0; i < txFrequencies.length; i++) {
            const tx = txFrequencies[i];
            const txStart = tx.frequency - tx.bandwidth / 2;
            const txEnd = tx.frequency + tx.bandwidth / 2;
            
            if (pim.frequency >= txStart && pim.frequency <= txEnd) {
                txInterferences.push({
                    pim: pim,
                    txBand: i + 1,
                    interferencePoint: pim.frequency
                });
            }
        }
    }
    
    // RX 대역 간섭 분석
    for (let pim of pimResults) {
        for (let i = 0; i < rxBands.length; i++) {
            const rx = rxBands[i];
            if (pim.frequency >= rx.start && pim.frequency <= rx.end) {
                rxInterferences.push({
                    pim: pim,
                    rxBand: i + 1,
                    interferencePoint: pim.frequency
                });
            }
        }
    }
    
    return { txInterferences, rxInterferences };
}

// 계산 실행
function calculate() {
    // 입력값 수집
    const txFreqInputs = document.querySelectorAll('.tx-freq');
    const txBwInputs = document.querySelectorAll('.tx-bw');
    const txUnitInputs = document.querySelectorAll('.tx-unit');
    
    const rxStartInputs = document.querySelectorAll('.rx-start');
    const rxEndInputs = document.querySelectorAll('.rx-end');
    const rxUnitInputs = document.querySelectorAll('.rx-unit');
    
    const txFrequencies = [];
    const rxBands = [];
    
    // TX 주파수 수집
    for (let i = 0; i < txFreqInputs.length; i++) {
        const freq = parseFloat(txFreqInputs[i].value);
        const bw = parseFloat(txBwInputs[i].value);
        const unit = parseFloat(txUnitInputs[i].value);
        
        if (freq && bw) {
            txFrequencies.push({
                frequency: freq * unit,
                bandwidth: bw
            });
        }
    }
    
    // RX 대역 수집
    for (let i = 0; i < rxStartInputs.length; i++) {
        const start = parseFloat(rxStartInputs[i].value);
        const end = parseFloat(rxEndInputs[i].value);
        const unit = parseFloat(rxUnitInputs[i].value);
        
        if (start && end) {
            rxBands.push({
                start: start * unit,
                end: end * unit
            });
        }
    }
    
    // 유효성 검사
    if (txFrequencies.length < 2) {
        alert('최소 2개 이상의 TX 주파수를 입력해주세요.');
        return;
    }
    
    // 계산 옵션 확인
    const orders = [];
    if (document.getElementById('calc-3rd').checked) orders.push(3);
    if (document.getElementById('calc-5th').checked) orders.push(5);
    if (document.getElementById('calc-7th').checked) orders.push(7);
    
    if (orders.length === 0) {
        alert('최소 하나 이상의 PIM 차수를 선택해주세요.');
        return;
    }
    
    // PIM 계산
    const freqValues = txFrequencies.map(f => f.frequency);
    const pimResults = calculatePIM(freqValues, orders);
    
    // 간섭 분석
    const { txInterferences, rxInterferences } = analyzeInterference(pimResults, txFrequencies, rxBands);
    
    // 결과 표시
    displayResults(pimResults, txInterferences, rxInterferences, txFrequencies, rxBands);
    drawChart(pimResults, txFrequencies, rxBands);
}

// 결과 표시
function displayResults(pimResults, txInterferences, rxInterferences, txFrequencies, rxBands) {
    document.getElementById('results-section').style.display = 'block';
    
    // 간섭 결과 표시
    const interferenceDiv = document.getElementById('interference-results');
    let interferenceHTML = '';
    
    if (rxInterferences.length > 0) {
        interferenceHTML += '<div class="interference-warning strong"><h3>⚠ RX 대역 간섭 감지!</h3>';
        rxInterferences.forEach((rxInt, index) => {
            interferenceHTML += `<p>${index + 1}. RX 대역 ${rxInt.rxBand} (${rxBands[rxInt.rxBand - 1].start} - ${rxBands[rxInt.rxBand - 1].end} MHz)에서 ${rxInt.pim.order}차 PIM (${rxInt.pim.formula} = ${rxInt.interferencePoint.toFixed(2)} MHz) 간섭 발생</p>`;
        });
        interferenceHTML += '</div>';
    }
    
    if (txInterferences.length > 0) {
        interferenceHTML += '<div class="interference-warning"><h3>⚠ TX 대역 자기간섭 감지!</h3>';
        txInterferences.forEach((txInt, index) => {
            interferenceHTML += `<p>${index + 1}. TX 대역 ${txInt.txBand}에서 ${txInt.pim.order}차 PIM (${txInt.pim.formula} = ${txInt.interferencePoint.toFixed(2)} MHz) 자기간섭 발생</p>`;
        });
        interferenceHTML += '</div>';
    }
    
    if (rxInterferences.length === 0 && txInterferences.length === 0) {
        interferenceHTML += '<div class="no-interference">✅ 간섭이 감지되지 않았습니다.</div>';
    }
    
    interferenceDiv.innerHTML = interferenceHTML;
    
    // PIM 상세 정보 표시
    const detailsDiv = document.getElementById('pim-details');
    let detailsHTML = '<table class="pim-table"><thead><tr><th>순번</th><th>PIM 주파수 (MHz)</th><th>차수</th><th>계산식</th><th>TX 주파수 (MHz)</th><th>상태</th></tr></thead><tbody>';
    
    pimResults.forEach((pim, index) => {
        let isInterfering = false;
        let status = '정상';
        
        // 간섭 체크
        for (let rxInt of rxInterferences) {
            if (rxInt.pim.frequency === pim.frequency) {
                isInterfering = true;
                status = `RX 대역 ${rxInt.rxBand} 간섭`;
                break;
            }
        }
        
        if (!isInterfering) {
            for (let txInt of txInterferences) {
                if (txInt.pim.frequency === pim.frequency) {
                    isInterfering = true;
                    status = `TX 대역 ${txInt.txBand} 자기간섭`;
                    break;
                }
            }
        }
        
        const rowClass = isInterfering ? 'interfering' : '';
        detailsHTML += `<tr class="${rowClass}"><td>${index + 1}</td><td>${pim.frequency.toFixed(2)}</td><td>${pim.order}차</td><td>${pim.formula} = ${pim.frequency.toFixed(2)}</td><td>${pim.sources.map(f => f.toFixed(2)).join(', ')}</td><td>${status}</td></tr>`;
    });
    
    detailsHTML += '</tbody></table>';
    detailsDiv.innerHTML = detailsHTML;
    
    // 결과 섹션으로 스크롤
    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
}

// 차트 그리기
function drawChart(pimResults, txFrequencies, rxBands) {
    const ctx = document.getElementById('frequencyChart').getContext('2d');
    
    // 기존 차트 제거
    if (chart) {
        chart.destroy();
    }
    
    // 데이터셋 준비
    const datasets = [];
    
    // 커스텀 박스 그리기 플러그인
    const customBoxPlugin = {
        id: 'customBox',
        beforeDraw: (chart) => {
            const ctx = chart.ctx;
            const xAxis = chart.scales.x;
            const yAxis = chart.scales.y;
            
            ctx.save();
            
            // RX 대역 그리기 (오렌지색 반투명)
            rxBands.forEach((rx, index) => {
                const xStart = xAxis.getPixelForValue(rx.start);
                const xEnd = xAxis.getPixelForValue(rx.end);
                const yTop = yAxis.top;
                const yBottom = yAxis.bottom;
                
                ctx.fillStyle = 'rgba(255, 152, 0, 0.2)';
                ctx.fillRect(xStart, yTop, xEnd - xStart, yBottom - yTop);
                
                ctx.strokeStyle = '#FF9800';
                ctx.lineWidth = 2;
                ctx.strokeRect(xStart, yTop, xEnd - xStart, yBottom - yTop);
                
                // 라벨
                ctx.fillStyle = '#FF9800';
                ctx.font = 'bold 11px Arial';
                ctx.fillText(`RX 대역 ${index + 1}`, xStart + 5, yTop + 15);
            });
            
            // TX 대역 그리기 (검정색 반투명)
            txFrequencies.forEach((tx, index) => {
                const txStart = tx.frequency - tx.bandwidth / 2;
                const txEnd = tx.frequency + tx.bandwidth / 2;
                const xStart = xAxis.getPixelForValue(txStart);
                const xEnd = xAxis.getPixelForValue(txEnd);
                const yTop = yAxis.getPixelForValue(1.15);
                const yBottom = yAxis.getPixelForValue(0.85);
                
                ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.fillRect(xStart, yTop, xEnd - xStart, yBottom - yTop);
                
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 2;
                ctx.strokeRect(xStart, yTop, xEnd - xStart, yBottom - yTop);
            });
            
            ctx.restore();
        }
    };
    
    // TX 주파수 (중심점)
    const txData = txFrequencies.map(f => ({
        x: f.frequency,
        y: 1,
        frequency: f.frequency,
        type: 'TX',
        bandwidth: f.bandwidth
    }));
    datasets.push({
        label: 'TX 송신 주파수',
        data: txData,
        backgroundColor: '#000000',
        borderColor: '#000000',
        pointRadius: 10,
        pointHoverRadius: 12,
        pointStyle: 'circle'
    });
    
    // 3차 PIM
    const pim3Data = pimResults.filter(p => p.order === 3).map(p => ({
        x: p.frequency,
        y: 0.9,
        frequency: p.frequency,
        type: '3차 PIM',
        formula: p.formula,
        order: p.order
    }));
    datasets.push({
        label: '3차 PIM',
        data: pim3Data,
        backgroundColor: '#2196F3',
        borderColor: '#2196F3',
        pointRadius: 7,
        pointHoverRadius: 10,
        pointStyle: 'triangle'
    });
    
    // 5차 PIM
    const pim5Data = pimResults.filter(p => p.order === 5).map(p => ({
        x: p.frequency,
        y: 0.8,
        frequency: p.frequency,
        type: '5차 PIM',
        formula: p.formula,
        order: p.order
    }));
    datasets.push({
        label: '5차 PIM',
        data: pim5Data,
        backgroundColor: '#F44336',
        borderColor: '#F44336',
        pointRadius: 7,
        pointHoverRadius: 10,
        pointStyle: 'rect'
    });
    
    // 7차 PIM
    const pim7Data = pimResults.filter(p => p.order === 7).map(p => ({
        x: p.frequency,
        y: 0.7,
        frequency: p.frequency,
        type: '7차 PIM',
        formula: p.formula,
        order: p.order
    }));
    datasets.push({
        label: '7차 PIM',
        data: pim7Data,
        backgroundColor: '#4CAF50',
        borderColor: '#4CAF50',
        pointRadius: 7,
        pointHoverRadius: 10,
        pointStyle: 'crossRot'
    });
    
    // 애노테이션 (RX 대역)
    const annotations = {};
    rxBands.forEach((rx, index) => {
        annotations[`rxBand${index}`] = {
            type: 'box',
            xMin: rx.start,
            xMax: rx.end,
            yMin: 0,
            yMax: 1.2,
            backgroundColor: 'rgba(255, 152, 0, 0.2)',
            borderColor: '#FF9800',
            borderWidth: 2,
            label: {
                display: true,
                content: `RX 대역 ${index + 1}`,
                position: 'start',
                backgroundColor: 'rgba(255, 152, 0, 0.7)',
                font: {
                    size: 11,
                    weight: 'bold'
                }
            }
        };
    });
    
    // 차트 생성
    try {
        chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: datasets
            },
            plugins: [customBoxPlugin],
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const point = context.raw;
                                let label = `${point.type}: ${point.frequency.toFixed(2)} MHz`;
                                if (point.formula) {
                                    label += `\n계산식: ${point.formula}`;
                                }
                                if (point.bandwidth) {
                                    label += `\n대역폭: ${point.bandwidth} MHz`;
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: '주파수 (MHz)',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            display: true,
                            color: '#e0e0e0'
                        }
                    },
                    y: {
                        display: false,
                        min: 0,
                        max: 1.2
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                }
            }
        });
        
        // 애노테이션 플러그인이 있는 경우 추가
        if (window.ChartAnnotation) {
            chart.options.plugins.annotation = {
                annotations: annotations
            };
            chart.update();
        }
        
    } catch (error) {
        console.error('차트 생성 오류:', error);
        alert('차트를 생성하는 중 오류가 발생했습니다: ' + error.message);
    }
}
