// ฟังก์ชันติดตามพัสดุจากหมายเลขที่ป้อน
async function trackParcel() {
    try {
        const trackingNumber = document.getElementById('trackingNumber').value.trim();
        // ตรวจสอบว่าผู้ใช้ได้ป้อนหมายเลขพัสดุหรือไม่
        if (!trackingNumber) { 
            const resultElement = document.getElementById('result');
            resultElement.innerText = 'Please enter the parcel number.';
            resultElement.className = 'status';
            document.getElementById('statusImage').style.display = 'none';
            return;
        }

        // เรียก API เพื่อตรวจสอบสถานะพัสดุ
        const res = await fetch(`http://localhost:3000/parcels/tracking/${trackingNumber}`);
        if (!res.ok) {
            throw new Error('Parcel not found');
        }

        const data = await res.json();
        const status = data.status;

        // แสดงสถานะพัสดุที่ได้รับจาก API
        const resultElement = document.getElementById('result');
        resultElement.innerText = `Status: ${status}`;
        resultElement.className = 'status'; 

        const statusImageMapping = { // แมปสถานะพัสดุกับภาพที่สอดคล้องกัน
            "รับเข้าระบบ": "img/11.png",
            "ระหว่างขนส่ง": "img/22.png",
            "ออกนำจ่าย": "img/33.png",
            "นำจ่ายสำเร็จ": "img/44.png"
        };

        // แสดงภาพสถานะพัสดุที่ตรงกับข้อมูล
        const statusImageEl = document.getElementById('statusImage');
        if (statusImageMapping[status]) {
            statusImageEl.src = statusImageMapping[status];
            statusImageEl.alt = status;
            statusImageEl.style.display = 'block';
        } else {
            statusImageEl.style.display = 'none';
        }
    } catch (error) { // กรณีเกิดข้อผิดพลาด เช่น API ไม่ทำงาน หรือไม่มีพัสดุนี้
        const resultElement = document.getElementById('result');
        console.error('Something went wrong:', error);
        resultElement.innerText = 'Parcel not found or an error occurred';
        resultElement.className = 'status'; // ใช้ฟอนต์ Kanit
        document.getElementById('statusImage').style.display = 'none';
    }
}


// สไลด์
// ตัวแปรเก็บดัชนีของสไลด์ปัจจุบัน
let slideIndex = 0;

// ฟังก์ชันแสดงสไลด์แบบอัตโนมัติ
function showSlides() {
    const slides = document.getElementsByClassName('slide');
    
    // ซ่อนสไลด์ทั้งหมดก่อน
    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = 'none';
    }
    
    slideIndex++; // เพิ่มค่าดัชนี
    
    // ถ้าถึงสไลด์สุดท้ายแล้ว ให้กลับไปที่สไลด์แรก
    if (slideIndex > slides.length) { slideIndex = 1; }
    
    // แสดงสไลด์ปัจจุบัน
    slides[slideIndex - 1].style.display = 'block';
    
    setTimeout(showSlides, 5000); // เปลี่ยนสไลด์ทุกๆ 5 วินาที
}

// ฟังก์ชันเปลี่ยนสไลด์ด้วยปุ่ม Next / Prev
function changeSlide(n) {
    slideIndex += n; // เพิ่มหรือลดค่าดัชนีสไลด์
    const slides = document.getElementsByClassName('slide');

    // ตรวจสอบว่าเลยขอบเขตของสไลด์หรือไม่
    if (slideIndex > slides.length) { slideIndex = 1; }
    if (slideIndex < 1) { slideIndex = slides.length; }

    // ซ่อนสไลด์ทั้งหมดก่อน
    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = 'none';
    }

    // แสดงสไลด์ที่ต้องการ
    slides[slideIndex - 1].style.display = 'block';
}

window.onload = showSlides;