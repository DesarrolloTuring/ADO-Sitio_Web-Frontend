// import '../css/cargarInformacion.css';
// import '../css/generalModulos.css';
// import Header from "../components/header";
// import Sidebar from "../components/sidebar";
// import React, { useState } from 'react';
// import ExcelJS from 'exceljs';

// const CargarInformacion = () => {
//     const [selectedFile, setSelectedFile] = useState(null);
//     const [uploadStatus, setUploadStatus] = useState('');
//     const [loading, setLoading] = useState(false);
//     const [isDragging, setIsDragging] = useState(false);
//     const [selectedCategory, setSelectedCategory] = useState('');
//     const [progress, setProgress] = useState(0);
//     const [previewData, setPreviewData] = useState(null);

//     const handleFileSelect = (event) => {
//         const file = event.target.files[0];
//         validateFile(file);
//     };

//     const handleDrop = (event) => {
//         event.preventDefault();
//         setIsDragging(false);
//         const file = event.dataTransfer.files[0];
//         validateFile(file);
//     };

//     const validateFile = async (file) => {
//         const allowedTypes = [
//             'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//             'application/vnd.ms-excel'
//         ];

//         if (file && allowedTypes.includes(file.type)) {
//             setSelectedFile(file);
//             setUploadStatus('');
//             setProgress(0);
//             await previewExcel(file);
//         } else {
//             setUploadStatus('error');
//             setSelectedFile(null);
//             setProgress(0);
//             setPreviewData(null);
//         }
//     };

//     const previewExcel = async (file) => {
//         try {
//             const workbook = new ExcelJS.Workbook();
//             const arrayBuffer = await file.arrayBuffer();
//             await workbook.xlsx.load(arrayBuffer);
    
//             const worksheet = workbook.worksheets[0];
//             const headers = [];
//             const rows = [];
    
//             // Leer los encabezados (primera fila)
//             worksheet.getRow(1).eachCell((cell) => {
//                 headers.push(cell.value);
//             });
    
//             // Leer todas las filas de datos (a partir de la fila 2)
//             for (let i = 2; i <= worksheet.rowCount; i++) {
//                 const row = [];
//                 worksheet.getRow(i).eachCell((cell) => {
//                     let value = cell.value;
    
//                     // Convertir las fechas a cadenas legibles
//                     if (value instanceof Date) {
//                         value = value.toLocaleDateString(); // Ajusta el formato según tus necesidades
//                     }
    
//                     row.push(value);
//                 });
//                 if (row.length > 0) rows.push(row); // Agregar la fila si tiene contenido
//             }
    
//             setPreviewData({ headers, rows });
//         } catch (error) {
//             console.error('Error al leer el archivo:', error);
//             setPreviewData(null);
//         }
//     };
    
    

//     const handleUpload = async () => {
//         if (!selectedFile || !selectedCategory) {
//             alert('Seleccione un archivo y una categoría antes de continuar.');
//             return;
//         }
    
//         setLoading(true);
//         setProgress(0);
//         try {
//             const formData = new FormData();
//             formData.append('file', selectedFile);
//             formData.append('category', selectedCategory);
    
//             console.log('Uploading file:', {
//                 name: selectedFile.name,
//                 size: selectedFile.size,
//                 type: selectedFile.type,
//                 category: selectedCategory
//             });
    
//             const response = await fetch('http://localhost:3000/api/upload-historical', {
//                 method: 'POST',
//                 body: formData
//             });
    
//             if (!response.ok) {
//                 const errorData = await response.json();
//                 // console.error('Upload failed:', errorData);
//                 throw new Error(errorData.error || 'Upload failed');
//             }
    
//             const reader = response.body.getReader();
//             // let receivedLength = 0;
    
//             while (true) {
//                 const { done, value } = await reader.read();
                
//                 if (done) {
//                     setUploadStatus('success');
//                     break;
//                 }
    
//                 const text = new TextDecoder().decode(value);
//                 try {
//                     const data = JSON.parse(text);
//                     if (data.progress) {
//                         setProgress(data.progress);
//                     }
//                 } catch (e) {
//                     console.error('Error parsing progress data:', e);
//                 }
//             }
//         } catch (error) {
//             console.error('Upload error:', error);
//             setUploadStatus('error');
//             alert(`Error al cargar el archivo: ${error.message}`);
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="app-container">
//             <Header />
//             <div className="main-container">
//                 <Sidebar />
//                 <main className="main-content">
//                     <h1>Cargar Información</h1>
//                     <div className="container-carga-informacion">
//                         <div className="carga-grid">
//                             <div
//                                 className={`carga-seccion ${isDragging ? 'carga-arrastrando' : ''}`}
//                                 onDragOver={(e) => {
//                                     e.preventDefault();
//                                     setIsDragging(true);
//                                 }}
//                                 onDragLeave={() => setIsDragging(false)}
//                                 onDrop={handleDrop}
//                             >
//                                 <div className="carga-header">
//                                     <span className="upload-icon">📊</span>
//                                     <h2>Carga Histórica</h2>
//                                 </div>
//                                 <div className="carga-seleccion">
//                                     <label htmlFor="category-select">Seleccionar tabla:</label>
//                                     <select
//                                         id="category-select"
//                                         value={selectedCategory}
//                                         onChange={(e) => setSelectedCategory(e.target.value)}
//                                         className="select-category"
//                                     >
//                                         <option value="" disabled>--Seleccione una opción--</option>
//                                         <option value="socios">Información de socios</option>
//                                         <option value="shopping">Indicadores financieros</option>
//                                     </select>
//                                 </div>
//                                 <div className={`upload-area ${isDragging ? 'area-line' : ''}`}>
//                                     <label className="upload-label">
//                                         <div className="upload-content">
//                                             <span className="upload-icon">📂</span>
//                                             <p className="upload-instrucciones">
//                                                 <span>Click para cargar</span> o arrastrar archivo
//                                             </p>
//                                             <p className="upload-nota">Excel (2015 en adelante)</p>
//                                         </div>
//                                         <input
//                                             type="file"
//                                             className="input-oculto"
//                                             accept=".xlsx,.xls"
//                                             onChange={handleFileSelect}
//                                         />
//                                     </label>
//                                 </div>
                               
//                                 {previewData && (
//                                     <div className="preview-container">
//                                         <h3>Vista Previa</h3>
//                                         <div className="table-container2">
//                                             <table className="preview-table">
//                                                 <thead>
//                                                     <tr>
//                                                         {previewData.headers.map((header, index) => (
//                                                             <th key={index}>{header}</th>
//                                                         ))}
//                                                     </tr>
//                                                 </thead>
//                                                 <tbody>
//                                                     {previewData.rows.map((row, rowIndex) => (
//                                                         <tr key={rowIndex}>
//                                                             {row.map((cell, cellIndex) => (
//                                                                 <td key={cellIndex}>{cell}</td>
//                                                             ))}
//                                                         </tr>
//                                                     ))}
//                                                 </tbody>
//                                             </table>
//                                         </div>
//                                         <p className="preview-note">Mostrando todas filas del archivo</p>
//                                     </div>
//                                 )}
//                                  {selectedFile && (
//                                     <div className="archivo-detalles">
//                                         <span className="archivo-nombre">{selectedFile.name}</span>
//                                         <button
//                                             onClick={handleUpload}
//                                             disabled={loading}
//                                             className="boton-subir"
//                                         >
//                                             {loading ? 'Cargando...' : 'Subir'}
//                                         </button>
//                                     </div>
//                                 )}
//                                 {loading && (
//                                     <div className="progress-container">
//                                         <div 
//                                             className="progress-bar"
//                                             style={{ width: `${progress}%` }}
//                                         />
//                                         <span className="progress-text">{progress}% Completado</span>
//                                     </div>
//                                 )}
//                                 {uploadStatus === 'success' && (
//                                     <div className="mensaje-exito">
//                                         Archivo cargado correctamente
//                                     </div>
//                                 )}
//                                 {uploadStatus === 'error' && (
//                                     <div className="mensaje-error">
//                                         Error al cargar el archivo. Intente nuevamente.
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     </div>
//                 </main>
//             </div>
//         </div>
//     );
// };

// export default CargarInformacion;