async function login() {
  const messageDOM = document.getElementById('message'); // ตัวแปรเก็บ DOM ของข้อความแจ้งเตือน

  try {
      // รับค่าจากช่องป้อนข้อมูล
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value;

      // เคลียร์ข้อความแจ้งเตือนก่อนหน้า
      messageDOM.innerHTML = '';
      messageDOM.className = '';

      // ตรวจสอบว่ากรอกข้อมูลครบหรือไม่
      if (!username || !password) {
          messageDOM.innerHTML = "<div>Please enter your username and password.</div>";
          messageDOM.className = "message danger";
          return;
      }

      // ส่งคำขอไปที่เซิร์ฟเวอร์เพื่อตรวจสอบข้อมูลล็อกอิน
      const res = await fetch('http://localhost:3000/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
      });

      const data = await res.json(); // แปลงข้อมูลที่ได้จากเซิร์ฟเวอร์เป็น JSON

      if (res.ok) { // ถ้าล็อกอินสำเร็จ
        messageDOM.innerHTML = "<div>Login successful</div>";
        messageDOM.className = "message success";

        // บันทึกชื่อผู้ใช้ลงใน localStorage
        localStorage.setItem('currentUser', data.username);
    
        // เปลี่ยนหน้าไปยังหน้า parcel.html หลังจาก 2 วินาที
        setTimeout(() => {
            window.location.href = 'parcel.html'; 
        }, 2000);
      } else { // ถ้าล็อกอินไม่สำเร็จ
        messageDOM.innerHTML = "<div>Login error: " + (data.message || 'Invalid credentials.') + "</div>";
        messageDOM.className = "message danger";
      }
    
  } catch (error) {
      // จัดการข้อผิดพลาดในกรณีที่เซิร์ฟเวอร์ไม่ตอบสนองหรือมีปัญหาอื่น ๆ
      console.error('An error occurred during login:', error);
      messageDOM.innerHTML = "<div>An error occurred logging in.</div>";
      messageDOM.className = "message danger";
  }
}
