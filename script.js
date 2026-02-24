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

let mangrovesWioChart = null;
let mangrovesGlobalChart = null;
let coralWioChart = null;
let coralGlobalChart = null;
let combinedWioChart = null;
let combinedGlobalChart = null;

function toggleEcosystem(type) {
    const checkbox = document.getElementById(`${type}-check`);
    const areaInput = document.getElementById(`${type}-area`);
    
    if (checkbox.checked) {
        areaInput.disabled = false;
        areaInput.focus();
    } else {
        areaInput.disabled = true;
        areaInput.value = '';
    }
    
    calculateServices();
}

function calculateServices() {
    const mangrovesChecked = document.getElementById('mangroves-check').checked;
    const coralChecked = document.getElementById('coral-check').checked;
    const mangrovesHectares = parseFloat(document.getElementById('mangroves-area').value) || 0;
    const coralHectares = parseFloat(document.getElementById('coral-area').value) || 0;

    // Show/hide results sections
    document.getElementById('mangroves-results').style.display = mangrovesChecked && mangrovesHectares > 0 ? 'block' : 'none';
    document.getElementById('coral-results').style.display = coralChecked && coralHectares > 0 ? 'block' : 'none';
    document.getElementById('combined-results').style.display = 
        (mangrovesChecked && mangrovesHectares > 0 && coralChecked && coralHectares > 0) ? 'block' : 'none';

    // Calculate Mangroves
    if (mangrovesChecked && mangrovesHectares > 0) {
        calculateEcosystem('Mangroves', mangrovesHectares, 'mangroves');
    }

    // Calculate Coral Reefs
    if (coralChecked && coralHectares > 0) {
        calculateEcosystem('Coral reefs', coralHectares, 'coral');
    }

    // Calculate Combined
    if (mangrovesChecked && mangrovesHectares > 0 && coralChecked && coralHectares > 0) {
        calculateCombined(mangrovesHectares, coralHectares);
    }
}

function calculateEcosystem(ecosystemType, hectares, prefix) {
    // Get data for selected ecosystem
    const wioServices = wioData[ecosystemType] || [];
    const globalServices = globalData[ecosystemType] || [];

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
    document.getElementById(`${prefix}-wio-total`).textContent = 
        `$${wioTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    document.getElementById(`${prefix}-global-total`).textContent = 
        `$${globalTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

    // Update charts
    updateChart(`${prefix}Wio`, wioServiceData);
    updateChart(`${prefix}Global`, globalServiceData);
}

function calculateCombined(mangrovesHectares, coralHectares) {
    // Combine data from both ecosystems
    let wioServices = [];
    let globalServices = [];
    
    // Add mangroves data
    if (wioData['Mangroves']) {
        wioServices = wioServices.concat(
            wioData['Mangroves'].map(item => ({
                ...item,
                service: `Mangroves - ${item.service}`,
                value: item.value * mangrovesHectares
            }))
        );
    }
    if (globalData['Mangroves']) {
        globalServices = globalServices.concat(
            globalData['Mangroves'].map(item => ({
                ...item,
                service: `Mangroves - ${item.service}`,
                value: item.value * mangrovesHectares
            }))
        );
    }
    
    // Add coral reefs data
    if (wioData['Coral reefs']) {
        wioServices = wioServices.concat(
            wioData['Coral reefs'].map(item => ({
                ...item,
                service: `Coral Reefs - ${item.service}`,
                value: item.value * coralHectares
            }))
        );
    }
    if (globalData['Coral reefs']) {
        globalServices = globalServices.concat(
            globalData['Coral reefs'].map(item => ({
                ...item,
                service: `Coral Reefs - ${item.service}`,
                value: item.value * coralHectares
            }))
        );
    }

    // Calculate totals
    const wioTotal = wioServices.reduce((sum, item) => sum + item.value, 0);
    const globalTotal = globalServices.reduce((sum, item) => sum + item.value, 0);

    // Update total value displays
    document.getElementById('combined-wio-total').textContent = 
        `$${wioTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    document.getElementById('combined-global-total').textContent = 
        `$${globalTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

    // Update charts
    updateChart('combinedWio', wioServices);
    updateChart('combinedGlobal', globalServices);
}

function updateChart(chartId, serviceData) {
    const ctx = document.getElementById(`${chartId}Chart`).getContext('2d');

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

    // Get the correct chart reference based on chartId
    let chartRef;
    switch(chartId) {
        case 'mangrovesWio': chartRef = mangrovesWioChart; break;
        case 'mangrovesGlobal': chartRef = mangrovesGlobalChart; break;
        case 'coralWio': chartRef = coralWioChart; break;
        case 'coralGlobal': chartRef = coralGlobalChart; break;
        case 'combinedWio': chartRef = combinedWioChart; break;
        case 'combinedGlobal': chartRef = combinedGlobalChart; break;
    }

    // Destroy previous chart if it exists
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
                        color: chartId.startsWith('combined') ? 'white' : '#003049',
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
    switch(chartId) {
        case 'mangrovesWio': mangrovesWioChart = newChart; break;
        case 'mangrovesGlobal': mangrovesGlobalChart = newChart; break;
        case 'coralWio': coralWioChart = newChart; break;
        case 'coralGlobal': coralGlobalChart = newChart; break;
        case 'combinedWio': combinedWioChart = newChart; break;
        case 'combinedGlobal': combinedGlobalChart = newChart; break;
    }
}

// Initialize with zero values
calculateServices();
