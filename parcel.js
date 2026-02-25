// ฟังก์ชันแสดงข้อความแจ้งเตือน
function displayMessage(message, type) {
    const messageContainer = document.getElementById('messageContainer');
    messageContainer.innerText = message;
    messageContainer.className = `message ${type}`;
    setTimeout(() => {
        messageContainer.innerText = '';
        messageContainer.className = 'message';
    }, 3000);
}

// ฟังก์ชันเพิ่มพัสดุใหม่
async function addParcel() {
    try {
        const currentUser = localStorage.getItem('currentUser'); 

        if (!currentUser) {
            displayMessage('Please log in first.', 'danger');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }

        // ดึงข้อมูลเลขพัสดุและสถานะจากฟอร์ม
        const trackingNumber = document.getElementById('trackingNumber').value.trim();
        const statusSelect = document.getElementById('status');
        const status = statusSelect.options[statusSelect.selectedIndex].value; 

        if (!trackingNumber || !status) {
            displayMessage('Please fill out the information completely.', 'danger');
            return;
        }

        // ส่งข้อมูลไปยังเซิร์ฟเวอร์
        const response = await fetch('http://localhost:3000/parcels', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: currentUser, trackingNumber, status })
        });

        if (response.ok) {
            const result = await response.json();
            displayMessage('Successfully added parcel.', 'success');
            console.log('Response:', result);
        } else {
            const error = await response.json();
            console.error('Error:', error);
            displayMessage('Something went wrong: ' + error.message, 'danger');
        }
    } catch (error) {
        console.error('Something went wrong:', error);
        displayMessage('Something went wrong while adding the parcel.', 'danger');
    }
}

// ฟังก์ชันสำหรับแก้ไขพัสดุ
async function editParcel() {
    const parcelId = window.parcelId;

    const trackingNumber = document.getElementById('trackingNumber').value.trim();
    const statusSelect = document.getElementById('status');
    const status = statusSelect.options[statusSelect.selectedIndex].value; 

    if (!trackingNumber || !status) {
        displayMessage('Please fill out all fields.', 'danger');
        return;
    }

    try {
        // ส่งข้อมูลอัปเดตไปยังเซิร์ฟเวอร์
        const response = await fetch(`http://localhost:3000/parcels/${parcelId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tracking_number: trackingNumber, status: status })
        });

        if (response.ok) {
            displayMessage('Parcel updated successfully.', 'success');
        } else {
            const error = await response.json();
            console.error('Error:', error);
            displayMessage('Error updating parcel: ' + error.message, 'danger');
        }
    } catch (error) {
        console.error('Error updating parcel:', error);
        displayMessage('Something went wrong while updating the parcel.', 'danger');
    }
}

// ฟังก์ชันโหลดข้อมูลพัสดุที่ต้องการแก้ไข
async function loadParcel(parcelId) {
    try {
        const response = await fetch(`http://localhost:3000/parcels/${parcelId}`);
        if (response.ok) {
            const parcel = await response.json();
            document.getElementById('trackingNumber').value = parcel.tracking_number;
            document.getElementById('status').value = parcel.status;
        } else {
            displayMessage('Failed to load parcel data.', 'danger');
        }
    } catch (error) {
        console.error('Error loading parcel data:', error);
        displayMessage('Something went wrong while loading parcel data.', 'danger');
    }
}

// ฟังก์ชันเริ่มต้นเมื่อหน้าเว็บโหลด
document.addEventListener('DOMContentLoaded', function() {
    const params = new URLSearchParams(window.location.search);
    const parcelId = params.get('id');

    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');

    if (parcelId) {// ถ้าเป็นโหมดแก้ไข
        formTitle.innerText = 'Edit Parcel'; 
        submitBtn.innerText = 'Update';
        submitBtn.onclick = editParcel;
        window.parcelId = parcelId;
        loadParcel(parcelId);
    } else { // ถ้าเป็นโหมดเพิ่มพัสดุใหม่
        formTitle.innerText = "Let's Add Parcel";
        submitBtn.innerText = 'Submit';
        submitBtn.onclick = addParcel;
    }
});
