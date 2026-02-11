//ale
let documentos = JSON.parse(localStorage.getItem("documentos")) || [
  { id: 1, nombre: "Informe Anual Q1 2024.pdf", categoria: "Informes" },
  { id: 2, nombre: "Lista de Tareas Pendientes.txt", categoria: "Tareas" },
  { id: 3, nombre: "Plan de Proyecto Alpha.docx", categoria: "Proyectos" },
  { id: 4, nombre: "Logo Final V2.png", categoria: "Imágenes" },
  { id: 5, nombre: "Bocetos de Diseño UX.pptx", categoria: "Proyectos" },
];
let categorias = JSON.parse(localStorage.getItem("categorias")) || [
    { nombre: "Informes", icono: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png" },
    { nombre: "Tareas", icono: "https://cdn-icons-png.flaticon.com/512/2906/2906877.png" },
    { nombre: "Proyectos", icono: "https://cdn-icons-png.flaticon.com/512/3135/3135800.png" },
    { nombre: "Imágenes", icono: "https://cdn-icons-png.flaticon.com/512/1864/1864514.png" },
];

// VARIABLES GLOBALES 
let archivoASubir = null; 
let filtroActual = '';
let filtroCategoriaActual = null; 
let direccionOrden = {};

//INICIALIZACIÓN
document.addEventListener("DOMContentLoaded", () => {
  cargarTema();
  renderizarCategorias();
  renderizarTablaDocumentos(documentos);
  configurarZonaCarga();
  configurarBusqueda();
  configurarAnimacionesScroll();
  rellenarSelectsCategoria(); 
});

//FUNCIONES DE RENDERIZADO Y VISUALIZACIÓN

function rellenarSelectsCategoria() {
    const selectSubir = document.getElementById('categoria-documento-subir');
    const selectEditar = document.getElementById('categoria-documento-editar');

    selectSubir.innerHTML = ''; 
    selectEditar.innerHTML = '';
    
    const opcionDefectoSubir = document.createElement('option');
    opcionDefectoSubir.value = 'Tareas';
    opcionDefectoSubir.textContent = 'Selecciona Categoria (predeterminado: Tareas)';
    selectSubir.appendChild(opcionDefectoSubir);

    const opcionDefectoEditar = document.createElement('option');
    opcionDefectoEditar.value = '';
    opcionDefectoEditar.textContent = 'Selecciona una categoría';
    selectEditar.appendChild(opcionDefectoEditar);

    categorias.forEach(cat => {
        const opcionSubir = document.createElement('option');
        opcionSubir.value = cat.nombre;
        opcionSubir.textContent = cat.nombre;
        selectSubir.appendChild(opcionSubir);
        
        const opcionEditar = document.createElement('option');
        opcionEditar.value = cat.nombre;
        opcionEditar.textContent = cat.nombre;
        selectEditar.appendChild(opcionEditar);
    });
    
    selectSubir.value = 'Tareas';
}

function renderizarTablaDocumentos(docs) {
  const cuerpoTabla = document.getElementById("cuerpo-tabla-documentos");
  cuerpoTabla.innerHTML = "";
  
  if (docs.length === 0) {
    document.getElementById("sin-resultados").style.display = 'block';
    return;
  } else {
    document.getElementById("sin-resultados").style.display = 'none';
  }

  docs.forEach(doc => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${doc.id}</td>
      <td>${doc.nombre}</td>
      <td>${doc.categoria}</td>
      <td>
        <button onclick="verDocumento(${doc.id})" class="action-view">Ver</button>
        <button onclick="editarDocumento(${doc.id})" class="action-edit">Editar</button>
        <button onclick="eliminarDocumento(${doc.id})" class="action-delete">Eliminar</button>
      </td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

function renderizarCategorias() {
    const grillaCategorias = document.getElementById("grilla-categorias");
    grillaCategorias.innerHTML = "";
    
    categorias.forEach(cat => {
        const contadorDocs = documentos.filter(d => d.categoria === cat.nombre).length;
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("cat-card");
        
        if (filtroCategoriaActual === cat.nombre) {
            tarjeta.style.border = '2px solid var(--primary-color)';
            tarjeta.style.transform = 'scale(1.02)';
        }
        
        tarjeta.innerHTML = `
            <img src="${cat.icono}" alt="${cat.nombre}">
            <h4>${cat.nombre}</h4>
            <p>${contadorDocs} documentos</p>
        `;
        tarjeta.addEventListener('click', () => filtrarPorCategoria(cat.nombre));
        
        grillaCategorias.appendChild(tarjeta);
    });
    localStorage.setItem("categorias", JSON.stringify(categorias));
    rellenarSelectsCategoria(); 
}
//fin ale


// DIEGO FUNCIONES DE FILTRADO Y BÚSQUEDA 

function configurarBusqueda() {
    const inputBusqueda = document.getElementById('input-busqueda');
    inputBusqueda.addEventListener('keyup', manejarBusqueda);
}

function manejarBusqueda() {
    filtroActual = document.getElementById('input-busqueda').value.toLowerCase();
    filtroCategoriaActual = null; 
    renderizarCategorias(); 
    aplicarFiltros();
}

function filtrarPorCategoria(nombreCategoria) {
    filtroCategoriaActual = nombreCategoria;
    document.getElementById('input-busqueda').value = '';
    filtroActual = '';
    renderizarCategorias(); 
    aplicarFiltros();
    
    document.querySelector(".documentos").scrollIntoView({ behavior: 'smooth' });
}

function limpiarFiltroCategoria() {
    filtroCategoriaActual = null;
    document.getElementById('input-busqueda').value = '';
    filtroActual = '';
    renderizarCategorias(); 
    aplicarFiltros();
}

function aplicarFiltros() {
    const titulo = document.querySelector(".documentos h3");
    let documentosFiltrados = [...documentos];

    if (filtroCategoriaActual) {
        titulo.innerHTML = `Mis Documentos (${filtroCategoriaActual}) <button class="btn-primary" style="margin-left: 10px; padding: 5px 10px;" onclick="limpiarFiltroCategoria()">X Quitar Filtro</button>`;
        documentosFiltrados = documentosFiltrados.filter(doc => 
            doc.categoria === filtroCategoriaActual
        );
    } else {
        titulo.innerHTML = "Mis Documentos";
    }
    
    if (filtroActual) {
        documentosFiltrados = documentosFiltrados.filter(doc => 
            doc.nombre.toLowerCase().includes(filtroActual) ||
            doc.categoria.toLowerCase().includes(filtroActual)
        );
    }
    
    renderizarTablaDocumentos(documentosFiltrados);
}

function ordenarTabla(indiceColumna) {
    const mapaClaves = { 0: 'id', 1: 'nombre', 2: 'categoria' };
    const clave = mapaClaves[indiceColumna];
    
    direccionOrden[clave] = direccionOrden[clave] === 'asc' ? 'desc' : 'asc';
    const direccion = direccionOrden[clave];

    documentos.sort((a, b) => {
        let valorA = a[clave];
        let valorB = b[clave];
        
        if (typeof valorA === 'string') {
            valorA = valorA.toLowerCase();
            valorB = valorB.toLowerCase();
        }
        
        if (valorA < valorB) return direccion === 'asc' ? -1 : 1;
        if (valorA > valorB) return direccion === 'asc' ? 1 : -1;
        return 0;
    });

    aplicarFiltros();
}
//FIN DIEGO
//STIVEN  FUNCIONES DE SUBIDA DE ARCHIVOS 

function configurarZonaCarga() {
    const zonaCarga = document.getElementById('zona-carga');
    const inputArchivo = document.getElementById('input-archivo');

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(nombreEvento => {
        zonaCarga.addEventListener(nombreEvento, prevenirPorDefecto, false);
        document.body.addEventListener(nombreEvento, prevenirPorDefecto, false);
    });

    function prevenirPorDefecto(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(nombreEvento => {
        zonaCarga.addEventListener(nombreEvento, () => zonaCarga.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(nombreEvento => {
        zonaCarga.addEventListener(nombreEvento, () => zonaCarga.classList.remove('dragover'), false);
    });

    zonaCarga.addEventListener('drop', manejarDrop, false);
    zonaCarga.addEventListener('click', () => inputArchivo.click(), false);
    inputArchivo.addEventListener('change', (e) => manejarSeleccionArchivo(e.target.files), false);
    
    function manejarDrop(e) {
        const transferencia = e.dataTransfer;
        const archivos = transferencia.files;
        manejarSeleccionArchivo(archivos);
    }

    function manejarSeleccionArchivo(archivos) {
        const estadoSubida = document.getElementById('estado-subida');
        if (archivos.length === 1) {
            archivoASubir = archivos[0];
            estadoSubida.textContent = `Archivo seleccionado: ${archivoASubir.name}. Ahora pulsa "Subir Archivo".`;
            
            const inputNombre = document.getElementById('nombre-documento-subir');
            if (inputNombre.value.trim() === '') {
                inputNombre.value = archivoASubir.name.replace(/\.[^/.]+$/, ""); 
            }
        } else {
            alert("Error: Solo puedes seleccionar un archivo a la vez.");
            archivoASubir = null;
            estadoSubida.textContent = '';
        }
    }
}

function iniciarSubida() {
    if (!archivoASubir) {
        alert("Error: Por favor, selecciona un archivo primero.");
        return;
    }

    const inputNombreDoc = document.getElementById('nombre-documento-subir');
    const selectCategoriaDoc = document.getElementById('categoria-documento-subir');

    const nuevoNombreDoc = inputNombreDoc.value.trim() || archivoASubir.name;
    const nuevaCategoriaDoc = selectCategoriaDoc.value || 'Tareas';

    simularSubida(nuevoNombreDoc, nuevaCategoriaDoc);
}
    
function simularSubida(nombreDoc, categoriaDoc) {
    const barraCarga = document.getElementById('barra-carga');
    const contenedorBarra = document.getElementById('contenedor-barra-carga');
    const estadoSubida = document.getElementById('estado-subida');
    
    contenedorBarra.style.display = 'block';
    barraCarga.style.width = '0%';
    estadoSubida.textContent = `Subiendo "${nombreDoc}" a la categoría ${categoriaDoc}...`;

    let progreso = 0;
    const intervalo = setInterval(() => {
        progreso += Math.random() * 10;
        if (progreso >= 100) {
            progreso = 100;
            clearInterval(intervalo);
            barraCarga.style.width = '100%';
            barraCarga.textContent = '100%';
            estadoSubida.textContent = `Subida de "${nombreDoc}" completada!`;
            
            const nuevoDoc = { id: Date.now(), nombre: nombreDoc, categoria: categoriaDoc };
            documentos.push(nuevoDoc);
            localStorage.setItem("documentos", JSON.stringify(documentos));
            
            archivoASubir = null;
            document.getElementById('nombre-documento-subir').value = '';
            document.getElementById('input-archivo').value = null;

            aplicarFiltros();
            renderizarCategorias(); 
            
            setTimeout(() => {
                contenedorBarra.style.display = 'none';
                estadoSubida.textContent = '';
            }, 2000);
        }
        
        const porcentaje = Math.min(100, progreso).toFixed(0);
        barraCarga.style.width = `${porcentaje}%`;
        barraCarga.textContent = `${porcentaje}%`;
    }, 300);
}

// FUNCIONES GENERALES

function verDocumento(id) {
    const doc = documentos.find(d => d.id === id);
    if (!doc) return;
    
    document.getElementById('nombre-documento-ver').textContent = doc.nombre;
    document.getElementById('categoria-documento-ver').textContent = doc.categoria;
    
    document.getElementById('modal-ver').style.display = 'block';
}

function editarDocumento(id) {
  const doc = documentos.find(d => d.id === id);
  if (!doc) return;

  document.getElementById('id-documento-editar').value = id;
  document.getElementById('nombre-documento-editar').value = doc.nombre;
  document.getElementById('categoria-documento-editar').value = doc.categoria;

  document.getElementById('modal-editar').style.display = 'block';
}

function guardarEdicion() {
    const id = parseInt(document.getElementById('id-documento-editar').value);
    const nuevoNombre = document.getElementById('nombre-documento-editar').value.trim();
    const nuevaCategoria = document.getElementById('categoria-documento-editar').value;

    if (!nuevoNombre || !nuevaCategoria) {
        alert("Error: Por favor, rellena todos los campos.");
        return;
    }

    const indice = documentos.findIndex(d => d.id === id);
    if (indice !== -1) {
        documentos[indice].nombre = nuevoNombre;
        documentos[indice].categoria = nuevaCategoria;
        
        localStorage.setItem("documentos", JSON.stringify(documentos));
        aplicarFiltros();
        renderizarCategorias();
        alert(`Documento "${nuevoNombre}" actualizado.`);
        cerrarModalEditar();
    } else {
        alert("Error: Documento no encontrado.");
    }
}

function eliminarDocumento(id) {
  if (confirm("¿Estás seguro de que quieres eliminar este documento?")) {
    documentos = documentos.filter(d => d.id !== id);
    localStorage.setItem("documentos", JSON.stringify(documentos));
    
    aplicarFiltros();
    renderizarCategorias();
    alert("Documento eliminado");
  }
}
//FIN STIVEN

//JAVI

function guardarNuevaCategoria() {
    const nombreNuevaCat = document.getElementById('nombre-nueva-categoria').value.trim();
    if (nombreNuevaCat && !categorias.some(c => c.nombre.toLowerCase() === nombreNuevaCat.toLowerCase())) {
        
        const nuevaCat = {
            nombre: nombreNuevaCat,
            icono: "https://cdn-icons-png.flaticon.com/512/3595/3595460.png"
        };
        
        categorias.push(nuevaCat);
        renderizarCategorias();
        alert(`Categoría "${nombreNuevaCat}" creada con éxito.`);
        cerrarModalCategoria();
    } else if (nombreNuevaCat) {
        alert("Error: Esa categoría ya existe.");
    } else {
        alert("Error: El nombre de la categoría no puede estar vacío.");
    }
}

// MANEJO DE MODALES 

function abrirModalCategoria() { document.getElementById('modal-categoria').style.display = 'block'; }
function cerrarModalCategoria() { document.getElementById('modal-categoria').style.display = 'none'; }
function cerrarModalVer() { document.getElementById('modal-ver').style.display = 'none'; }
function cerrarModalEditar() { document.getElementById('modal-editar').style.display = 'none'; }

window.onclick = function(evento) {
  const modalCategoria = document.getElementById('modal-categoria');
  const modalEditar = document.getElementById('modal-editar');
  const modalVer = document.getElementById('modal-ver');
  
  if (evento.target == modalCategoria) cerrarModalCategoria();
  if (evento.target == modalEditar) cerrarModalEditar();
  if (evento.target == modalVer) cerrarModalVer();
}

// FUNCIONES DE DISEÑO

function alternarMenu() {
  const barraLateral = document.getElementById("barra-lateral");
  const fondoOscuro = document.getElementById("fondo-oscuro");
  barraLateral.classList.toggle("active");
  fondoOscuro.classList.toggle("active");
}

function configurarAnimacionesScroll() {
    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visible');
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.fade-up').forEach(elemento => {
        observador.observe(elemento);
    });
}

function alternarTema() {
    const cuerpo = document.body;
    const botonTema = document.getElementById('boton-tema');
    
    if (cuerpo.classList.contains('light-mode')) {
        cuerpo.classList.replace('light-mode', 'dark-mode');
        botonTema.textContent = '🌙'; 
        localStorage.setItem('theme', 'dark');
    } else {
        cuerpo.classList.replace('dark-mode', 'light-mode');
        botonTema.textContent = '☀️'; 
        localStorage.setItem('theme', 'light');
    }
}

function cargarTema() {
    const tema = localStorage.getItem('theme') || 'light';
    const cuerpo = document.body;
    const botonTema = document.getElementById('boton-tema');
    
    cuerpo.classList.remove('light-mode', 'dark-mode');
    cuerpo.classList.add(`${tema}-mode`);
    botonTema.textContent = tema === 'dark' ? '🌙' : '☀️';
}
//FIN JAVI