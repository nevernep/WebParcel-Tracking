// ฟังก์ชันแสดงกล่องยืนยันก่อนดำเนินการลบข้อมูล
function showConfirmModal(message) {
  return new Promise((resolve) => {
      const confirmModal = document.getElementById("confirmModal");
      const confirmMessage = document.getElementById("confirmMessage");
      const yesBtn = document.getElementById("confirmYes");
      const noBtn = document.getElementById("confirmNo");

      confirmMessage.textContent = message; // กำหนดข้อความยืนยัน
      confirmModal.style.display = "block"; // แสดงกล่องยืนยัน

      // ฟังก์ชันซ่อนกล่องยืนยันและล้าง event listeners
      const cleanUp = () => {
          confirmModal.style.display = "none";
          yesBtn.removeEventListener("click", handleYes);
          noBtn.removeEventListener("click", handleNo);
      };

      // เมื่อกดปุ่ม "Yes" -> ซ่อนกล่อง และ resolve(true)
      const handleYes = () => {
          cleanUp();
          resolve(true);
      };

      // เมื่อกดปุ่ม "No" -> ซ่อนกล่อง และ resolve(false)
      const handleNo = () => {
          cleanUp();
          resolve(false);
      };

      // เพิ่ม event listeners ให้ปุ่ม Yes และ No
      yesBtn.addEventListener("click", handleYes);
      noBtn.addEventListener("click", handleNo);
  });
}

// กำหนด BASE_URL สำหรับ API
const BASE_URL = 'http://localhost:3000';

// โหลดข้อมูลเมื่อหน้าเว็บโหลดเสร็จ
window.onload = async () => {
  await loadData();
};

// ฟังก์ชันโหลดข้อมูลพัสดุจากเซิร์ฟเวอร์
const loadData = async () => {
  try {
      const response = await axios.get(`${BASE_URL}/parcels`); // ดึงข้อมูลพัสดุจาก API
      console.log(response.data);

      const parcelTable = document.getElementById('parcel-table'); // ดึงตารางพัสดุ
      let htmlData = '';

      // วนลูปสร้างแถวในตารางสำหรับแต่ละพัสดุ
      response.data.forEach(parcel => {
          htmlData += `
              <tr>
                  <td>${parcel.id}</td>
                  <td>${parcel.tracking_number}</td>
                  <td>${parcel.status}</td>
                  <td class="actions">
                      <a href='parcel.html?id=${parcel.id}' class="edit-btn">
                          <i class="lni lni-pencil-1"></i> <!-- ปุ่มแก้ไข -->
                      </a>
                      <button class="delete-btn" data-id='${parcel.id}'>
                          <i class="lni lni-trash-3"></i> <!-- ปุ่มลบ -->
                      </button>
                  </td>
              </tr>`;
      });

      parcelTable.innerHTML = htmlData; // นำ HTML ไปแสดงในตาราง

      // เพิ่ม event ให้ปุ่มลบพัสดุ
      document.querySelectorAll('.delete-btn').forEach(button => {
          button.addEventListener('click', async (event) => {
              const id = event.currentTarget.dataset.id; // ดึง ID ของพัสดุที่ต้องการลบ
              const confirmed = await showConfirmModal("Are you sure you want to delete this parcel?"); // แสดงกล่องยืนยัน

              if (confirmed) { // ถ้าผู้ใช้กดยืนยัน
                  try {
                      await axios.delete(`${BASE_URL}/parcels/${id}`); // ส่งคำขอลบไปยัง API
                      loadData(); // โหลดข้อมูลใหม่เพื่ออัปเดตตาราง
                  } catch (error) {
                      console.error('Error:', error); // แสดงข้อผิดพลาดหากลบไม่สำเร็จ
                  }
              }
          });
      });

  } catch (error) {
      console.error('Error fetching data:', error); // แสดงข้อผิดพลาดหากโหลดข้อมูลไม่สำเร็จ
  }
};
