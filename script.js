// WIO-specific data from CSV (Average Int$/ha/year)
const wioData = {
    'Mangroves': [
        {
            service: 'Climate regulation',
            seea: 'Global climate regulation services',
            specific: 'carbon sequestration',
            value: 908,
            dataPoints: 6
        },
        {
            service: 'Erosion prevention',
            seea: 'Soil erosion control services',
            specific: 'Protection against coastal erosion and shoreline protection',
            value: 3706,
            dataPoints: 8
        },
        {
            service: 'Food',
            seea: 'Wild fish and other natural aquatic biomass provisioning services',
            specific: 'Fisheries',
            value: 597,
            dataPoints: 10
        },
        {
            service: 'Moderation of extreme events',
            seea: 'Not specified',
            specific: 'Coastal protection services',
            value: 135,
            dataPoints: 4
        },
        {
            service: 'Opportunities for recreation and tourism',
            seea: 'Recreation-related services; Education, scientific and research services',
            specific: 'Recreation and research',
            value: 264,
            dataPoints: 4
        },
        {
            service: 'Raw materials',
            seea: 'Wood provisioning services',
            specific: 'Provision of timber and firewood',
            value: 1684,
            dataPoints: 6
        }
    ],
    'Coral reefs': [
        {
            service: 'Existence, bequest values',
            seea: 'Ecosystem and species appreciation',
            specific: 'Reef conservation',
            value: 7628,
            dataPoints: 4
        },
        {
            service: 'Opportunities for recreation and tourism',
            seea: 'Recreation-related services',
            specific: 'Tourism',
            value: 4441,
            dataPoints: 14
        }
    ]
};

// Global data from WIO-specific and global per unit values CSV (2024 Int$/ha/year)
const globalData = {
    'Mangroves': [
        {
            service: 'Climate regulation',
            seea: 'Global climate regulation services',
            specific: 'carbon sequestration',
            value: 1667,
            dataPoints: 42
        },
        {
            service: 'Erosion prevention',
            seea: 'Soil erosion control services',
            specific: 'Protection against coastal erosion and shoreline protection',
            value: 8521,
            dataPoints: 19
        },
        {
            service: 'Food',
            seea: 'Wild fish and other natural aquatic biomass provisioning services',
            specific: 'Fisheries',
            value: 8232,
            dataPoints: 215
        },
        {
            service: 'Moderation of extreme events',
            seea: 'Not specified',
            specific: 'Coastal protection services',
            value: 17440,
            dataPoints: 36
        },
        {
            service: 'Opportunities for recreation and tourism',
            seea: 'Recreation-related services; Education, scientific and research services',
            specific: 'Recreation and research',
            value: 7416,
            dataPoints: 63
        },
        {
            service: 'Raw materials',
            seea: 'Wood provisioning services',
            specific: 'Provision of timber and firewood',
            value: 6944,
            dataPoints: 114
        },
        {
            service: 'Existence, bequest values',
            seea: 'Ecosystem and species appreciation',
            specific: 'Conservation value',
            value: 17332,
            dataPoints: 16
        }
    ],
    'Coral reefs': [
        {
            service: 'Existence, bequest values',
            seea: 'Ecosystem and species appreciation',
            specific: 'Reef conservation',
            value: 22780,
            dataPoints: 108
        },
        {
            service: 'Opportunities for recreation and tourism',
            seea: 'Recreation-related services',
            specific: 'Tourism',
            value: 7601,
            dataPoints: 205
        },
        {
            service: 'Food',
            seea: 'Wild fish and other natural aquatic biomass provisioning services',
            specific: 'Fisheries',
            value: 898,
            dataPoints: 68
        },
        {
            service: 'Moderation of extreme events',
            seea: 'Not specified',
            specific: 'Coastal protection services',
            value: 17417,
            dataPoints: 17
        },
        {
            service: 'Raw materials',
            seea: 'Wood provisioning services',
            specific: 'Resource extraction',
            value: 22441,
            dataPoints: 4
        },
        {
            service: 'Erosion prevention',
            seea: 'Soil erosion control services',
            specific: 'Coastal protection',
            value: 4143,
            dataPoints: 11
        }
    ]
};

let wioChart = null;
let globalChart = null;

function calculateServices() {
    const hectares = parseFloat(document.getElementById('hectares').value) || 0;
    
    // Get selected ecosystems from checkboxes
    const selectedEcosystems = [];
    if (document.getElementById('mangroves-check').checked) {
        selectedEcosystems.push('Mangroves');
    }
    if (document.getElementById('coral-check').checked) {
        selectedEcosystems.push('Coral reefs');
    }

    // Combine data from all selected ecosystems
    let wioServices = [];
    let globalServices = [];
    
    selectedEcosystems.forEach(ecosystem => {
        if (wioData[ecosystem]) {
            wioServices = wioServices.concat(
                wioData[ecosystem].map(item => ({
                    ...item,
                    service: `${ecosystem} - ${item.service}`
                }))
            );
        }
        if (globalData[ecosystem]) {
            globalServices = globalServices.concat(
                globalData[ecosystem].map(item => ({
                    ...item,
                    service: `${ecosystem} - ${item.service}`
                }))
            );
        }
    });

    // Calculate total value for each service - WIO
    const wioServiceData = wioServices.map(item => ({
        service: item.service,
        seea: item.seea,
        specific: item.specific,
        value: item.value * hectares,
        dataPoints: item.dataPoints
    }));

    // Calculate total value for each service - Global
    const globalServiceData = globalServices.map(item => ({
        service: item.service,
        seea: item.seea,
        specific: item.specific,
        value: item.value * hectares,
        dataPoints: item.dataPoints
    }));

    // Calculate totals
    const wioTotal = wioServiceData.reduce((sum, item) => sum + item.value, 0);
    const globalTotal = globalServiceData.reduce((sum, item) => sum + item.value, 0);

    // Update total value displays
    document.getElementById('wio-total-value').textContent = 
        `$${wioTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    document.getElementById('global-total-value').textContent = 
        `$${globalTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

    // Update charts
    updateChart('wio', wioServiceData);
    updateChart('global', globalServiceData);
}

function updateChart(type, serviceData) {
    const canvasId = type === 'wio' ? 'wioChart' : 'globalChart';
    const ctx = document.getElementById(canvasId).getContext('2d');

    // Filter out zero values
    const filteredData = serviceData.filter(item => item.value > 0);
    
    const labels = filteredData.map(item => item.service);
    const data = filteredData.map(item => item.value);
    const seeaInfo = filteredData.map(item => item.seea);
    const dataPointsInfo = filteredData.map(item => item.dataPoints);

    // Color palette
    const colors = [
        '#003049', // Main brand color
        '#d62828', // Red
        '#f77f00', // Orange
        '#fcbf49', // Yellow
        '#06a77d', // Teal
        '#0077b6', // Blue
        '#6a4c93', // Purple
        '#d90429', // Crimson
        '#2a9d8f', // Turquoise
        '#e76f51'  // Coral
    ];

    // Destroy previous chart if it exists
    const chartRef = type === 'wio' ? wioChart : globalChart;
    if (chartRef) {
        chartRef.destroy();
    }

    // Create new chart
    const newChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: 'white',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 12
                        },
                        color: '#003049',
                        usePointStyle: true,
                        pointStyle: 'circle'
                    },
                    onClick: function(e, legendItem, legend) {
                        const index = legendItem.index;
                        const chart = legend.chart;
                        const meta = chart.getDatasetMeta(0);
                        
                        // Toggle the data visibility
                        meta.data[index].hidden = !meta.data[index].hidden;
                        chart.update();
                    },
                    onHover: function(e) {
                        e.native.target.style.cursor = 'pointer';
                    },
                    onLeave: function(e) {
                        e.native.target.style.cursor = 'default';
                    }
                },
                tooltip: {
                    callbacks: {
                        title: function(context) {
                            return context[0].label;
                        },
                        label: function(context) {
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `Value: $${value.toLocaleString('en-US')} (${percentage}%)`;
                        },
                        afterLabel: function(context) {
                            const seea = seeaInfo[context.dataIndex];
                            const dataPoints = dataPointsInfo[context.dataIndex];
                            return [
                                `SEEA: ${seea}`,
                                `Data points: ${dataPoints}`
                            ];
                        }
                    }
                }
            }
        }
    });

    // Store the chart reference
    if (type === 'wio') {
        wioChart = newChart;
    } else {
        globalChart = newChart;
    }
}

// Initialize with zero values
calculateServices();
