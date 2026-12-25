const data = {
    RU: { "77": "Moscow", "78": "Saint Petersburg", "50": "Moscow Oblast", "16": "Tatarstan" }
  };
  
  document.getElementById("go").addEventListener("click", () => {
    const country = document.getElementById("country").value;
    const code = document.getElementById("code").value.trim();
    const name = data[country][code];
    document.getElementById("result").textContent =
      name ? `${code} = ${name}` : "Code not found";
  });