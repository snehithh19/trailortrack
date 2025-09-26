const ADMIN_PASSWORD = 'tailorpass';

function getOrders() {
  return JSON.parse(localStorage.getItem('orders') || '[]');
}
function saveOrders(o) {
  localStorage.setItem('orders', JSON.stringify(o));
}

document.addEventListener('DOMContentLoaded', () => {
  // Place order
  const orderForm = document.getElementById('orderForm');
  if (orderForm) {
    orderForm.addEventListener('submit', e => {
      e.preventDefault();
      const token = 'TK' + Date.now().toString().slice(-6);
      const order = {
        token,
        name: orderForm.name.value,
        phone: orderForm.phone.value,
        cloth: orderForm.cloth.value,
        pickup: orderForm.pickupDate.value,
        status: 'Received'
      };
      const all = getOrders();
      all.push(order);
      saveOrders(all);
      document.getElementById('orderResult').innerHTML =
        `<p>Your token is <strong>${token}</strong>. Save it to check status.</p>`;
      orderForm.reset();
    });
  }

  // Check status
  const statusForm = document.getElementById('statusForm');
  if (statusForm) {
    statusForm.addEventListener('submit', e => {
      e.preventDefault();
      const token = statusForm.token.value.trim();
      const order = getOrders().find(o => o.token === token);
      const out = document.getElementById('statusResult');
      out.innerHTML = order
        ? `<p>Status for <strong>${order.token}</strong>: ${order.status}<br>Pickup Date: ${order.pickup}</p>`
        : `<p style="color:red">Token not found.</p>`;
    });
  }

  // Admin login
  const adminForm = document.getElementById('adminLogin');
  if (adminForm) {
    adminForm.addEventListener('submit', e => {
      e.preventDefault();
      if (adminForm.adminPass.value === ADMIN_PASSWORD) {
        document.getElementById('adminArea').style.display = 'block';
        fillAdminTable();
      } else {
        alert('Wrong password');
      }
    });
  }
});

function fillAdminTable() {
  const body = document.getElementById('adminTableBody');
  body.innerHTML = '';
  getOrders().forEach(order => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${order.token}</td>
      <td>${order.name}</td>
      <td>${order.cloth}</td>
      <td>${order.pickup}</td>
      <td>
        <select data-token="${order.token}">
          ${['Received','Cutting','Stitching','Ironing','Ready for Pickup']
             .map(s => `<option ${s===order.status?'selected':''}>${s}</option>`).join('')}
        </select>
      </td>
      <td><button onclick="updateStatus('${order.token}')">Update</button></td>`;
    body.appendChild(row);
  });
}

function updateStatus(token) {
  const sel = document.querySelector(`select[data-token="${token}"]`);
  const all = getOrders();
  const idx = all.findIndex(o => o.token === token);
  if (idx > -1) {
    all[idx].status = sel.value;
    saveOrders(all);
    alert('Status updated!');
  }
}
