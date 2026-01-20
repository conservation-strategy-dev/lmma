// Real data from CSV (Average Int$/ha/year)
const ecosystemData = {
    'Mangroves': [
        {
            service: 'Climate regulation',
            seea: 'Global climate regulation services',
            specific: 'carbon sequestration',
            value: 749
        },
        {
            service: 'Erosion prevention',
            seea: 'Soil erosion control services',
            specific: 'Protection against coastal erosion and shoreline protection',
            value: 3058
        },
        {
            service: 'Food',
            seea: 'Wild fish and other natural aquatic biomass provisioning services',
            specific: 'Fisheries',
            value: 493
        },
        {
            service: 'Moderation of extreme events',
            seea: 'Not specified',
            specific: 'Coastal protection services',
            value: 111
        },
        {
            service: 'Opportunities for recreation and tourism',
            seea: 'Recreation-related services; Education, scientific and research services',
            specific: 'Recreation and research',
            value: 218
        },
        {
            service: 'Raw materials',
            seea: 'Wood provisioning services',
            specific: 'Provision of timber and firewood',
            value: 1389
        }
    ],
    'Coral reefs': [
        {
            service: 'Existence, bequest values',
            seea: 'Ecosystem and species appreciation',
            specific: 'Reef conservation',
            value: 6293
        },
        {
            service: 'Opportunities for recreation and tourism',
            seea: 'Recreation-related services',
            specific: 'Tourism',
            value: 3664
        }
    ]
};

let servicesChart = null;

function calculateServices() {
    const ecosystemType = document.getElementById('ecosystem-type').value;
    const hectares = parseFloat(document.getElementById('hectares').value) || 0;

    // Get data for selected ecosystem
    const ecosystemServices = ecosystemData[ecosystemType] || [];

    // Calculate total value for each service
    const serviceData = ecosystemServices.map(item => ({
        service: item.service,
        seea: item.seea,
        specific: item.specific,
        value: item.value * hectares
    }));

    // Calculate total
    const totalValue = serviceData.reduce((sum, item) => sum + item.value, 0);

    // Update total value display
    document.getElementById('total-value').textContent = 
        `$${totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

    // Update chart
    updateChart(serviceData);
}

function updateChart(serviceData) {
    const ctx = document.getElementById('servicesChart').getContext('2d');

    // Filter out zero values
    const filteredData = serviceData.filter(item => item.value > 0);
    
    const labels = filteredData.map(item => item.service);
    const data = filteredData.map(item => item.value);
    const seeaInfo = filteredData.map(item => item.seea);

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
    if (servicesChart) {
        servicesChart.destroy();
    }

    // Create new chart
    servicesChart = new Chart(ctx, {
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
                        color: '#003049'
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
                            return `SEEA: ${seea}`;
                        }
                    }
                }
            }
        }
    });
}

// Initialize with zero values
calculateServices();
