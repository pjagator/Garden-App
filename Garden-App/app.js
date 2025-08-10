// Florida Native Garden Tracker App
class FloridaNativeGardenTracker {
    constructor() {
        this.currentStream = null;
        this.capturedPhoto = null;
        this.inventory = JSON.parse(localStorage.getItem('floridaNativeInventory')) || [];
        this.seasonalChart = null;
        
        // Florida Native Plants Database
        this.floridaNativePlants = [
            {
                id: 1,
                commonName: "Live Oak",
                scientificName: "Quercus virginiana",
                type: "Tree",
                native: true,
                bloomingSeason: "Spring",
                months: [3, 4],
                description: "Iconic evergreen oak tree with spreading canopy",
                care: "Drought tolerant once established. Provides excellent shade and wildlife habitat.",
                uses: "Shade tree, wildlife habitat, windbreak",
                zones: "8-10",
                size: "40-80 feet tall and wide"
            },
            {
                id: 2,
                commonName: "Firebush",
                scientificName: "Hamelia patens",
                type: "Shrub",
                native: true,
                bloomingSeason: "Year-round",
                months: [1,2,3,4,5,6,7,8,9,10,11,12],
                description: "Orange-red tubular flowers attract butterflies and hummingbirds",
                care: "Low maintenance, drought tolerant. Prune lightly to maintain shape.",
                uses: "Butterfly garden, hummingbird garden, hedge, specimen",
                zones: "8-11",
                size: "6-12 feet tall, 6-8 feet wide"
            },
            {
                id: 3,
                commonName: "Coontie",
                scientificName: "Zamia integrifolia",
                type: "Cycad",
                native: true,
                bloomingSeason: "Spring",
                months: [3, 4, 5],
                description: "Florida's only native cycad with glossy green fronds",
                care: "Very low maintenance. Tolerates drought and various light conditions.",
                uses: "Understory plant, foundation planting, container plant",
                zones: "8-11",
                size: "3-4 feet tall and wide"
            },
            {
                id: 4,
                commonName: "Beautyberry",
                scientificName: "Callicarpa americana",
                type: "Shrub",
                native: true,
                bloomingSeason: "Summer",
                months: [6, 7, 8],
                description: "Purple berries in fall attract birds and wildlife",
                care: "Easy to grow, tolerates various conditions. Cut back in late winter.",
                uses: "Wildlife garden, rain garden, naturalized areas",
                zones: "6-10",
                size: "4-6 feet tall and wide"
            },
            {
                id: 5,
                commonName: "Wild Coffee",
                scientificName: "Psychotria nervosa",
                type: "Shrub",
                native: true,
                bloomingSeason: "Summer",
                months: [6, 7, 8, 9],
                description: "Small white flowers followed by red berries",
                care: "Prefers shade to partial shade. Regular watering.",
                uses: "Understory plant, shade garden, wildlife habitat",
                zones: "9-11",
                size: "4-6 feet tall, 3-4 feet wide"
            },
            {
                id: 6,
                commonName: "Simpson's Stopper",
                scientificName: "Myrcianthes fragrans",
                type: "Tree/Shrub",
                native: true,
                bloomingSeason: "Spring-Summer",
                months: [4, 5, 6, 7],
                description: "Fragrant white flowers and orange-red berries",
                care: "Drought tolerant once established. Prune to desired shape.",
                uses: "Hedge, screen, specimen tree, wildlife habitat",
                zones: "9-11",
                size: "15-25 feet tall, 10-15 feet wide"
            },
            {
                id: 7,
                commonName: "Coral Honeysuckle",
                scientificName: "Lonicera sempervirens",
                type: "Vine",
                native: true,
                bloomingSeason: "Spring-Fall",
                months: [3,4,5,6,7,8,9,10],
                description: "Tubular red flowers attract hummingbirds",
                care: "Easy to grow, drought tolerant. Provide support structure.",
                uses: "Arbor, fence covering, hummingbird garden",
                zones: "4-9",
                size: "10-20 feet long"
            },
            {
                id: 8,
                commonName: "Beach Sunflower",
                scientificName: "Helianthus debilis",
                type: "Groundcover",
                native: true,
                bloomingSeason: "Year-round",
                months: [1,2,3,4,5,6,7,8,9,10,11,12],
                description: "Yellow daisy-like flowers with spreading habit",
                care: "Very drought tolerant. Spreads naturally.",
                uses: "Groundcover, erosion control, wildflower garden",
                zones: "8-11",
                size: "2-3 feet tall, spreading"
            }
        ];
        
        this.seasonalTips = {
            1: "January: Plant cool season natives like Wild Coffee in shaded areas",
            2: "February: Good time to plant Live Oak and other tree species",
            3: "March: Spring blooming season begins - watch for Coontie flowers",
            4: "April: Peak spring planting time for most Florida natives",
            5: "May: Late spring - good time for Coral Honeysuckle planting",
            6: "June: Summer heat begins - Firebush and Beautyberry thrive",
            7: "July: Hot and humid - focus on watering new plantings",
            8: "August: Peak summer - established natives are drought tolerant",
            9: "September: Fall planting season begins - good for most species",
            10: "October: Excellent planting month with cooler temperatures",
            11: "November: Continue fall planting, prepare for winter",
            12: "December: Mild winter - good time to plan next year's garden"
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateInventoryDisplay();
        this.updateMonthlyTips();
        this.createSeasonalChart();
        this.updateStats();
    }
    
    setupEventListeners() {
        // Camera controls
        document.getElementById('startCamera').addEventListener('click', () => this.startCamera());
        document.getElementById('capturePhoto').addEventListener('click', () => this.capturePhoto());
        document.getElementById('fileInput').addEventListener('change', (e) => this.handleFileUpload(e));
        
        // Identification
        document.getElementById('identifyBtn').addEventListener('click', () => this.identifyPlant());
        document.getElementById('addToInventory').addEventListener('click', () => this.addToInventory());
        
        // Export
        document.getElementById('exportCSV').addEventListener('click', () => this.exportToCSV());
        document.getElementById('clearData').addEventListener('click', () => this.clearAllData());
    }
    
    async startCamera() {
        try {
            if (this.currentStream) {
                this.currentStream.getTracks().forEach(track => track.stop());
            }
            
            const constraints = {
                video: {
                    facingMode: { ideal: 'environment' }, // Prefer back camera
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            };
            
            this.currentStream = await navigator.mediaDevices.getUserMedia(constraints);
            const video = document.getElementById('video');
            video.srcObject = this.currentStream;
            
            document.getElementById('startCamera').style.display = 'none';
            document.getElementById('capturePhoto').style.display = 'block';
            
        } catch (error) {
            console.error('Error accessing camera:', error);
            alert('Unable to access camera. Please check permissions or use the upload option.');
        }
    }
    
    capturePhoto() {
        const video = document.getElementById('video');
        const canvas = document.getElementById('canvas');
        const context = canvas.getContext('2d');
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        this.capturedPhoto = canvas.toDataURL('image/jpeg', 0.8);
        this.showPhotoPreview(this.capturedPhoto);
        
        // Stop camera
        if (this.currentStream) {
            this.currentStream.getTracks().forEach(track => track.stop());
            this.currentStream = null;
        }
    }
    
    handleFileUpload(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.capturedPhoto = e.target.result;
                this.showPhotoPreview(this.capturedPhoto);
            };
            reader.readAsDataURL(file);
        }
    }
    
    showPhotoPreview(imageSrc) {
        const previewDiv = document.getElementById('photoPreview');
        const previewImg = document.getElementById('previewImg');
        
        previewImg.src = imageSrc;
        previewDiv.style.display = 'block';
        
        // Reset identification result
        document.getElementById('identificationResult').style.display = 'none';
    }
    
    identifyPlant() {
        if (!this.capturedPhoto) {
            alert('Please capture or upload a photo first.');
            return;
        }
        
        // Simulate AI identification by randomly selecting a Florida native plant
        const randomPlant = this.floridaNativePlants[Math.floor(Math.random() * this.floridaNativePlants.length)];
        
        // Add some random confidence
        const confidence = (Math.random() * 30 + 70).toFixed(1); // 70-100%
        
        this.showIdentificationResult(randomPlant, confidence);
    }
    
    showIdentificationResult(plant, confidence) {
        const resultDiv = document.getElementById('identificationResult');
        const resultContent = document.getElementById('resultContent');
        
        const currentMonth = new Date().getMonth() + 1;
        const isBloomingSeason = plant.months.includes(currentMonth);
        const bloomingStatus = isBloomingSeason ? "Currently in bloom!" : "Not currently blooming";
        
        resultContent.innerHTML = `
            <div class="plant-info">
                <h4>${plant.commonName}</h4>
                <p class="scientific-name">${plant.scientificName}</p>
                <span class="native-badge">Florida Native</span>
                <p><strong>Confidence:</strong> ${confidence}%</p>
                <p><strong>Type:</strong> ${plant.type}</p>
                <p><strong>Size:</strong> ${plant.size}</p>
                <p><strong>Zones:</strong> ${plant.zones}</p>
                <p><strong>Blooming Season:</strong> ${plant.bloomingSeason} (${bloomingStatus})</p>
                <p><strong>Description:</strong> ${plant.description}</p>
                <p><strong>Care:</strong> ${plant.care}</p>
                <p><strong>Uses:</strong> ${plant.uses}</p>
            </div>
        `;
        
        resultDiv.style.display = 'block';
        this.currentIdentification = { plant, confidence, photo: this.capturedPhoto };
    }
    
    addToInventory() {
        if (!this.currentIdentification) {
            alert('No identification to add.');
            return;
        }
        
        const entry = {
            id: Date.now(),
            ...this.currentIdentification.plant,
            confidence: this.currentIdentification.confidence,
            photo: this.currentIdentification.photo,
            dateAdded: new Date().toISOString(),
            notes: ''
        };
        
        this.inventory.push(entry);
        this.saveInventory();
        this.updateInventoryDisplay();
        this.updateStats();
        this.createSeasonalChart();
        
        alert(`${entry.commonName} added to your inventory!`);
        
        // Reset form
        document.getElementById('photoPreview').style.display = 'none';
        document.getElementById('identificationResult').style.display = 'none';
        this.capturedPhoto = null;
        this.currentIdentification = null;
        
        // Show inventory tab
        showTab('inventory');
    }
    
    updateInventoryDisplay() {
        const inventoryList = document.getElementById('inventoryList');
        
        if (this.inventory.length === 0) {
            inventoryList.innerHTML = '<p>No plants in your inventory yet. Start by taking a photo!</p>';
            return;
        }
        
        inventoryList.innerHTML = this.inventory.map(plant => `
            <div class="inventory-item">
                <button class="delete-btn" onclick="gardenApp.removeFromInventory(${plant.id})">×</button>
                <img src="${plant.photo}" alt="${plant.commonName}">
                <h4>${plant.commonName}</h4>
                <p class="scientific-name">${plant.scientificName}</p>
                <span class="native-badge">Florida Native</span>
                <p class="date">Added: ${new Date(plant.dateAdded).toLocaleDateString()}</p>
                <p><strong>Type:</strong> ${plant.type}</p>
                <p><strong>Blooming:</strong> ${plant.bloomingSeason}</p>
                <p><small>${plant.description}</small></p>
            </div>
        `).join('');
    }
    
    removeFromInventory(plantId) {
        if (confirm('Remove this plant from your inventory?')) {
            this.inventory = this.inventory.filter(plant => plant.id !== plantId);
            this.saveInventory();
            this.updateInventoryDisplay();
            this.updateStats();
            this.createSeasonalChart();
        }
    }
    
    updateStats() {
        document.getElementById('totalCount').textContent = this.inventory.length;
        document.getElementById('nativeCount').textContent = this.inventory.filter(plant => plant.native).length;
    }
    
    createSeasonalChart() {
        const ctx = document.getElementById('seasonalChart').getContext('2d');
        
        if (this.seasonalChart) {
            this.seasonalChart.destroy();
        }
        
        // Count plants by bloom months
        const monthCounts = new Array(12).fill(0);
        this.inventory.forEach(plant => {
            plant.months.forEach(month => {
                monthCounts[month - 1]++;
            });
        });
        
        this.seasonalChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Plants in Bloom',
                    data: monthCounts,
                    borderColor: '#4a7c59',
                    backgroundColor: 'rgba(74, 124, 89, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Your Florida Native Plants Blooming Schedule'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Number of Plants Blooming'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Month'
                        }
                    }
                }
            }
        });
    }
    
    updateMonthlyTips() {
        const currentMonth = new Date().getMonth() + 1;
        const monthlyTips = document.getElementById('monthlyTips');
        monthlyTips.innerHTML = `<p>${this.seasonalTips[currentMonth]}</p>`;
    }
    
    exportToCSV() {
        if (this.inventory.length === 0) {
            alert('No data to export.');
            return;
        }
        
        const headers = [
            'Common Name',
            'Scientific Name',
            'Type',
            'Native',
            'Blooming Season',
            'Size',
            'Zones',
            'Date Added',
            'Description',
            'Care Instructions',
            'Uses'
        ];
        
        const csvContent = [
            headers.join(','),
            ...this.inventory.map(plant => [
                `"${plant.commonName}"`,
                `"${plant.scientificName}"`,
                `"${plant.type}"`,
                plant.native ? 'Yes' : 'No',
                `"${plant.bloomingSeason}"`,
                `"${plant.size}"`,
                `"${plant.zones}"`,
                new Date(plant.dateAdded).toLocaleDateString(),
                `"${plant.description}"`,
                `"${plant.care}"`,
                `"${plant.uses}"`
            ].join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `florida-native-garden-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
    
    clearAllData() {
        if (confirm('This will permanently delete all your garden data. Are you sure?')) {
            this.inventory = [];
            this.saveInventory();
            this.updateInventoryDisplay();
            this.updateStats();
            this.createSeasonalChart();
            alert('All data cleared.');
        }
    }
    
    saveInventory() {
        localStorage.setItem('floridaNativeInventory', JSON.stringify(this.inventory));
    }
}

// Tab switching function
function showTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

// Initialize app when page loads
let gardenApp;
document.addEventListener('DOMContentLoaded', () => {
    gardenApp = new FloridaNativeGardenTracker();
});