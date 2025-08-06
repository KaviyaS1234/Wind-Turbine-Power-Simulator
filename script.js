let resultData = [];

function syncInput(id) {
  document.getElementById(id + "Input").value = document.getElementById(id).value;
}

function syncSlider(id) {
  document.getElementById(id).value = document.getElementById(id + "Input").value;
}

function submitSimulation() {
  const windSpeed = parseFloat(document.getElementById("windSpeed").value);
  const cp = parseFloat(document.getElementById("cp").value);
  const radius = parseFloat(document.getElementById("radius").value);

  const airDensity = 1.225;
  const sweptArea = Math.PI * Math.pow(radius, 2);

  const speeds = [];
  const powers = [];
  resultData = [["Wind Speed (m/s)", "Power Output (kW)"]];

  for (let v = 1; v <= 25; v++) {
    const power = 0.5 * airDensity * sweptArea * Math.pow(v, 3) * cp / 1000;
    speeds.push(v);
    powers.push(power.toFixed(2));
    resultData.push([v, power.toFixed(2)]);
  }

  Plotly.newPlot("chart", [{
    x: speeds,
    y: powers,
    mode: 'lines+markers',
    name: 'Power Output (kW)',
    line: { shape: 'spline' }
  }], {
    title: 'Estimated Wind Turbine Power Output',
    xaxis: { title: 'Wind Speed (m/s)' },
    yaxis: { title: 'Power Output (kW)' }
  });

  document.getElementById("downloadBtn").style.display = "inline-block";

  const reviewText = `
    <h3>📊 Review & Suggestion</h3>
    <p><strong>Wind Speed:</strong> ${windSpeed} m/s – ${windSpeed >= 12 ? "Good" : "May be low for optimal power"}</p>
    <p><strong>Cp:</strong> ${cp} – ${cp >= 0.45 ? "Very efficient" : "Could be improved"}</p>
    <p><strong>Blade Radius:</strong> ${radius} m – ${radius >= 10 ? "Large turbine, good capacity" : "Small turbine, moderate output"}</p>
  `;
  document.getElementById("review").innerHTML = reviewText;
}

function downloadResults() {
  let csvContent = "data:text/csv;charset=utf-8," + resultData.map(e => e.join(",")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "wind_turbine_power_output.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

document.getElementById("fileUpload").addEventListener("change", function (event) {
  const file = event.target.files[0];
  const warningBox = document.getElementById("uploadWarning");

  if (!file.name.endsWith(".csv") && !file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
    warningBox.innerText = "⚠️ Invalid file type! Please upload a .csv or Excel (.xlsx/.xls) file.";
    event.target.value = "";
    return;
  } else {
    warningBox.innerText = "✅ File uploaded: " + file.name;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const data = e.target.result;
    const workbook = XLSX.read(data, { type: 'binary' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    console.log("Uploaded data:", json);
  };

  reader.readAsBinaryString(file);
});
