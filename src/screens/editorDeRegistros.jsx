import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiDatabase,
  FiPlus,
  FiSearch,
  FiEdit3,
  FiChevronDown,
  FiX,
} from "react-icons/fi";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ModalMessage from "../components/modalMessage";
import { useAuth } from "../context/AuthContext";
// Datos mock para el editor de registros históricos
const MODELOS_MOCK = [
  { id: "lineas-financieras", descripcion: "Líneas Financieras" },
  { id: "indicadores", descripcion: "Indicadores" }
];

const TABLAS_POR_MODELO = {
  "lineas-financieras": [
    { nombre: "Líneas Financieras", descripcion: "Líneas Financieras", visible: true, estatus: true },
    { nombre: "Líneas Financieras Cascada", descripcion: "Líneas Financieras Cascada", visible: true, estatus: true },
    { nombre: "Líneas Financieras Detalles", descripcion: "Líneas Financieras Detalles", visible: true, estatus: true }
  ],
  "indicadores": [
    { nombre: "Indicadores", descripcion: "Indicadores", visible: true, estatus: true }
  ]
};

const METADATOS_MOCK = {
  "Líneas Financieras": [
    { nombre: "SK_FACT_FINANCIERO", tipo: "bigint", longitudMaxima: null },
    { nombre: "FK_TIEMPO", tipo: "int", longitudMaxima: null },
    { nombre: "FK_ENTIDAD", tipo: "int", longitudMaxima: null },
    { nombre: "FK_CUENTA_CONTABLE", tipo: "int", longitudMaxima: null },
    { nombre: "DX_LINEA_FINANCIERA", tipo: "varchar(100)", longitudMaxima: 100 },
    { nombre: "DN_MONTO_INICIAL", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_MONTO_DEBITO", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_MONTO_CREDITO", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_SALDO_FINAL", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DT_FECHA_PROCESO", tipo: "datetime", longitudMaxima: null },
    // { nombre: "DN_ESTATUS_CODIGO", tipo: "int", longitudMaxima: null }
  ],
  "Líneas Financieras Cascada": [
    { nombre: "SK_FACT_CASCADA", tipo: "bigint", longitudMaxima: null },
    { nombre: "FK_TIEMPO", tipo: "int", longitudMaxima: null },
    { nombre: "FK_ENTIDAD", tipo: "int", longitudMaxima: null },
    { nombre: "FK_LINEA_PADRE", tipo: "int", longitudMaxima: null },
    { nombre: "DX_LINEA_CASCADA", tipo: "varchar(100)", longitudMaxima: 100 },
    { nombre: "DN_NIVEL_JERARQUIA", tipo: "int", longitudMaxima: null },
    { nombre: "DN_MONTO_ACUMULADO", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_PORCENTAJE_TOTAL", tipo: "decimal(5,4)", longitudMaxima: null },
    { nombre: "DT_FECHA_CALCULO", tipo: "datetime", longitudMaxima: null },
    // { nombre: "DN_ESTATUS_CODIGO", tipo: "int", longitudMaxima: null }
  ],
  "Líneas Financieras Detalles": [
    { nombre: "SK_FACT_DETALLE", tipo: "bigint", longitudMaxima: null },
    { nombre: "FK_TIEMPO", tipo: "int", longitudMaxima: null },
    { nombre: "FK_ENTIDAD", tipo: "int", longitudMaxima: null },
    { nombre: "FK_SUCURSAL", tipo: "int", longitudMaxima: null },
    { nombre: "FK_CENTRO_COSTO", tipo: "int", longitudMaxima: null },
    { nombre: "DX_CODIGO_CUENTA", tipo: "varchar(20)", longitudMaxima: 20 },
    { nombre: "DX_DESCRIPCION_CUENTA", tipo: "varchar(255)", longitudMaxima: 255 },
    { nombre: "DN_MONTO_MES_ACTUAL", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_MONTO_MES_ANTERIOR", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_VARIACION_ABSOLUTA", tipo: "decimal(18,2)", longitudMaxima: null },
    { nombre: "DN_VARIACION_PORCENTUAL", tipo: "decimal(5,2)", longitudMaxima: null },
    { nombre: "DT_FECHA_ACTUALIZACION", tipo: "datetime", longitudMaxima: null },
    // { nombre: "DN_ESTATUS_CODIGO", tipo: "int", longitudMaxima: null }
  ],
  "Indicadores": [
    { nombre: "SK_FACT_INDICADOR", tipo: "bigint", longitudMaxima: null },
    { nombre: "FK_TIEMPO", tipo: "int", longitudMaxima: null },
    { nombre: "FK_ENTIDAD", tipo: "int", longitudMaxima: null },
    { nombre: "FK_TIPO_INDICADOR", tipo: "int", longitudMaxima: null },
    { nombre: "DX_NOMBRE_INDICADOR", tipo: "varchar(100)", longitudMaxima: 100 },
    { nombre: "DX_FORMULA_CALCULO", tipo: "varchar(500)", longitudMaxima: 500 },
    { nombre: "DN_VALOR_CALCULADO", tipo: "decimal(18,6)", longitudMaxima: null },
    { nombre: "DN_META_OBJETIVO", tipo: "decimal(18,6)", longitudMaxima: null },
    { nombre: "DN_DESVIACION_META", tipo: "decimal(18,6)", longitudMaxima: null },
    { nombre: "DX_UNIDAD_MEDIDA", tipo: "varchar(20)", longitudMaxima: 20 },
    { nombre: "DT_FECHA_CALCULO", tipo: "datetime", longitudMaxima: null },
    // { nombre: "DN_ESTATUS_CODIGO", tipo: "int", longitudMaxima: null }
  ]
};

const DATOS_MOCK = {
  "Líneas Financieras": [
    { 
      SK_FACT_FINANCIERO: 10001, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_CUENTA_CONTABLE: 11010, 
      DX_LINEA_FINANCIERA: "Efectivo y Equivalentes", 
      DN_MONTO_INICIAL: 2500000.00, 
      DN_MONTO_DEBITO: 850000.00, 
      DN_MONTO_CREDITO: 650000.00, 
      DN_SALDO_FINAL: 2700000.00,
      DT_FECHA_PROCESO: "2024-10-10T09:30:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_FINANCIERO: 10002, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_CUENTA_CONTABLE: 11020, 
      DX_LINEA_FINANCIERA: "Inversiones Temporales", 
      DN_MONTO_INICIAL: 1800000.00, 
      DN_MONTO_DEBITO: 400000.00, 
      DN_MONTO_CREDITO: 150000.00, 
      DN_SALDO_FINAL: 2050000.00,
      DT_FECHA_PROCESO: "2024-10-10T09:30:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_FINANCIERO: 10003, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_CUENTA_CONTABLE: 12010, 
      DX_LINEA_FINANCIERA: "Cuentas por Cobrar Comerciales", 
      DN_MONTO_INICIAL: 4200000.00, 
      DN_MONTO_DEBITO: 1200000.00, 
      DN_MONTO_CREDITO: 980000.00, 
      DN_SALDO_FINAL: 4420000.00,
      DT_FECHA_PROCESO: "2024-10-10T09:30:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_FINANCIERO: 10004, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_CUENTA_CONTABLE: 13010, 
      DX_LINEA_FINANCIERA: "Inventarios", 
      DN_MONTO_INICIAL: 6800000.00, 
      DN_MONTO_DEBITO: 2100000.00, 
      DN_MONTO_CREDITO: 1950000.00, 
      DN_SALDO_FINAL: 6950000.00,
      DT_FECHA_PROCESO: "2024-10-10T09:30:00",
      DN_ESTATUS_CODIGO: 1 
    }
  ],
  "Líneas Financieras Cascada": [
    { 
      SK_FACT_CASCADA: 20001, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_LINEA_PADRE: 10001, 
      DX_LINEA_CASCADA: "Efectivo en Caja", 
      DN_NIVEL_JERARQUIA: 2, 
      DN_MONTO_ACUMULADO: 450000.00, 
      DN_PORCENTAJE_TOTAL: 0.1667,
      DT_FECHA_CALCULO: "2024-10-10T10:15:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_CASCADA: 20002, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_LINEA_PADRE: 10001, 
      DX_LINEA_CASCADA: "Bancos Nacionales", 
      DN_NIVEL_JERARQUIA: 2, 
      DN_MONTO_ACUMULADO: 1800000.00, 
      DN_PORCENTAJE_TOTAL: 0.6667,
      DT_FECHA_CALCULO: "2024-10-10T10:15:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_CASCADA: 20003, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_LINEA_PADRE: 10001, 
      DX_LINEA_CASCADA: "Bancos Extranjeros", 
      DN_NIVEL_JERARQUIA: 2, 
      DN_MONTO_ACUMULADO: 450000.00, 
      DN_PORCENTAJE_TOTAL: 0.1667,
      DT_FECHA_CALCULO: "2024-10-10T10:15:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_CASCADA: 20004, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_LINEA_PADRE: 10003, 
      DX_LINEA_CASCADA: "Clientes Nacionales", 
      DN_NIVEL_JERARQUIA: 2, 
      DN_MONTO_ACUMULADO: 3536000.00, 
      DN_PORCENTAJE_TOTAL: 0.8000,
      DT_FECHA_CALCULO: "2024-10-10T10:15:00",
      DN_ESTATUS_CODIGO: 1 
    }
  ],
  "Líneas Financieras Detalles": [
    { 
      SK_FACT_DETALLE: 30001, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_SUCURSAL: 101, 
      FK_CENTRO_COSTO: 201, 
      DX_CODIGO_CUENTA: "1101001", 
      DX_DESCRIPCION_CUENTA: "Caja General - Sucursal Centro", 
      DN_MONTO_MES_ACTUAL: 125000.00, 
      DN_MONTO_MES_ANTERIOR: 110000.00, 
      DN_VARIACION_ABSOLUTA: 15000.00, 
      DN_VARIACION_PORCENTUAL: 13.64,
      DT_FECHA_ACTUALIZACION: "2024-10-10T08:45:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_DETALLE: 30002, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_SUCURSAL: 102, 
      FK_CENTRO_COSTO: 202, 
      DX_CODIGO_CUENTA: "1101002", 
      DX_DESCRIPCION_CUENTA: "Caja Chica - Sucursal Norte", 
      DN_MONTO_MES_ACTUAL: 25000.00, 
      DN_MONTO_MES_ANTERIOR: 20000.00, 
      DN_VARIACION_ABSOLUTA: 5000.00, 
      DN_VARIACION_PORCENTUAL: 25.00,
      DT_FECHA_ACTUALIZACION: "2024-10-10T08:45:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_DETALLE: 30003, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_SUCURSAL: 101, 
      FK_CENTRO_COSTO: 201, 
      DX_CODIGO_CUENTA: "1102001", 
      DX_DESCRIPCION_CUENTA: "Banco Nacional Principal", 
      DN_MONTO_MES_ACTUAL: 1850000.00, 
      DN_MONTO_MES_ANTERIOR: 1650000.00, 
      DN_VARIACION_ABSOLUTA: 200000.00, 
      DN_VARIACION_PORCENTUAL: 12.12,
      DT_FECHA_ACTUALIZACION: "2024-10-10T08:45:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_DETALLE: 30004, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_SUCURSAL: 103, 
      FK_CENTRO_COSTO: 203, 
      DX_CODIGO_CUENTA: "1201001", 
      DX_DESCRIPCION_CUENTA: "Clientes Sector Retail", 
      DN_MONTO_MES_ACTUAL: 2200000.00, 
      DN_MONTO_MES_ANTERIOR: 2050000.00, 
      DN_VARIACION_ABSOLUTA: 150000.00, 
      DN_VARIACION_PORCENTUAL: 7.32,
      DT_FECHA_ACTUALIZACION: "2024-10-10T08:45:00",
      DN_ESTATUS_CODIGO: 1 
    }
  ],
  "Indicadores": [
    { 
      SK_FACT_INDICADOR: 40001, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_TIPO_INDICADOR: 1, 
      DX_NOMBRE_INDICADOR: "ROE - Rentabilidad sobre Patrimonio", 
      DX_FORMULA_CALCULO: "(Utilidad Neta / Patrimonio Promedio) * 100", 
      DN_VALOR_CALCULADO: 18.75, 
      DN_META_OBJETIVO: 15.00, 
      DN_DESVIACION_META: 3.75, 
      DX_UNIDAD_MEDIDA: "Porcentaje",
      DT_FECHA_CALCULO: "2024-10-10T11:30:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_INDICADOR: 40002, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_TIPO_INDICADOR: 1, 
      DX_NOMBRE_INDICADOR: "ROA - Rentabilidad sobre Activos", 
      DX_FORMULA_CALCULO: "(Utilidad Neta / Activos Totales Promedio) * 100", 
      DN_VALOR_CALCULADO: 12.40, 
      DN_META_OBJETIVO: 10.00, 
      DN_DESVIACION_META: 2.40, 
      DX_UNIDAD_MEDIDA: "Porcentaje",
      DT_FECHA_CALCULO: "2024-10-10T11:30:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_INDICADOR: 40003, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_TIPO_INDICADOR: 2, 
      DX_NOMBRE_INDICADOR: "Liquidez Corriente", 
      DX_FORMULA_CALCULO: "Activos Corrientes / Pasivos Corrientes", 
      DN_VALOR_CALCULADO: 2.85, 
      DN_META_OBJETIVO: 2.00, 
      DN_DESVIACION_META: 0.85, 
      DX_UNIDAD_MEDIDA: "Ratio",
      DT_FECHA_CALCULO: "2024-10-10T11:30:00",
      DN_ESTATUS_CODIGO: 1 
    },
    { 
      SK_FACT_INDICADOR: 40004, 
      FK_TIEMPO: 202410, 
      FK_ENTIDAD: 1, 
      FK_TIPO_INDICADOR: 3, 
      DX_NOMBRE_INDICADOR: "Índice de Endeudamiento", 
      DX_FORMULA_CALCULO: "(Pasivos Totales / Activos Totales) * 100", 
      DN_VALOR_CALCULADO: 42.60, 
      DN_META_OBJETIVO: 50.00, 
      DN_DESVIACION_META: -7.40, 
      DX_UNIDAD_MEDIDA: "Porcentaje",
      DT_FECHA_CALCULO: "2024-10-10T11:30:00",
      DN_ESTATUS_CODIGO: 1 
    }
  ]
};

const EditorDeRegistros = () => {
  // TESTING: Cambia esta variable para testear diferentes tipos de mensajes
  const TESTING_SHOW_SUCCESS_MESSAGE = false; // Cambia a false para ver mensaje de error
  
  const { user } = useAuth();
  const [tipoTabla, setTipoTabla] = useState("");
  const [nombreTabla, setNombreTabla] = useState("");
  const [tablasDisponibles, setTablasDisponibles] = useState([]);
  const [tiposCatalogo, setTiposCatalogo] = useState([]);
  const [catalogos, setCatalogos] = useState([]);
  const [metadatos, setMetadatos] = useState([]);
  const [clavesForaneas, setClavesForaneas] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchColumn, setSearchColumn] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("info");
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    orden: 0,
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    show: false,
    record: null,
    recordId: null,
    message: "",
    type: "info",
    textBtn1: "",
    textBtn2: "",
    btn1: null,
    btn2: null,
    colorBtn2: "",
  });

  // Ref para el input de búsqueda
  const searchInputRef = useRef(null);

  // Card component similar to other modules
  const Card = (
    { children, className = "", icon: Icon, title, subtitle } // eslint-disable-line react/prop-types
  ) => (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}
    >
      {(title || Icon) && (
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
          {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            )}
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>
      )}
      {children}
    </div>
  );

  // Cargar tipos de catálogo al inicializar
  useEffect(() => {
    const cargarTipos = async () => {
      try {
        console.log("Cargando modelos...");
        
        setTiposCatalogo(MODELOS_MOCK);

        // Seleccionar la primera opción por defecto
        if (MODELOS_MOCK.length > 0) {
          setTipoTabla(MODELOS_MOCK[0].id);
        }
      } catch (error) {
        console.error("Error al cargar modelos:", error);
        setModalMessage("Error al cargar modelos");
        setModalType("error");
      }
    };
    cargarTipos();
  }, []);

  // Cargar tablas disponibles cuando cambia el tipo - USANDO DATOS MOCK
  useEffect(() => {
    const cargarTablas = async () => {
      if (!tipoTabla) {
        console.log("No hay tipo de tabla seleccionado");
        setTablasDisponibles([]);
        return;
      }

      console.log("Cargando tablas para modelo:", tipoTabla);

      try {
        setLoading(true);

        // Usar datos mock
        const tablasFormateadas = TABLAS_POR_MODELO[tipoTabla] || [];
        setTablasDisponibles(tablasFormateadas);

        // Seleccionar la primera tabla por defecto
        if (tablasFormateadas.length > 0) {
          setNombreTabla(tablasFormateadas[0].nombre);
        }
      } catch (error) {
        console.error("Error al cargar tablas:", error);
        setModalMessage(
          `Error al cargar tablas disponibles: ${error.message}`
        );
        setModalType("error");
        setTablasDisponibles([]);
      } finally {
        setLoading(false);
      }
    };
    cargarTablas();
  }, [tipoTabla]);

  // Filtrar registros localmente - optimizado con useMemo
  const catalogosFiltrados = useMemo(() => {
    if (!catalogos.length) {
      return [];
    }

    let filtrados = catalogos;

    // Verificar si la tabla tiene columna de estatus y si el usuario es admin
    const tieneColumnaEstatus = metadatos.some(
      (col) => col.nombre === "DN_ESTATUS_CODIGO"
    );
    const isAdminCatalogos = user?.permisos?.includes("Admin_Catalogos");

    // Solo filtrar registros inactivos si la tabla tiene columna de estatus Y el usuario NO es Admin_Catalogos
    if (tieneColumnaEstatus && !isAdminCatalogos) {
      filtrados = filtrados.filter((record) => {
        const estatus = record.DN_ESTATUS_CODIGO;
        return estatus === 1 || estatus === true;
      });
    }

    // Filtrar por término de búsqueda
    if (searchTerm.trim()) {
      if (searchColumn) {
        // Filtrar por columna específica
        filtrados = catalogos.filter((record) => {
          const valor = record[searchColumn];
          if (valor === null || valor === undefined) return false;

          // Convertir a string para búsqueda
          const valorString = String(valor).toLowerCase();
          const terminoBusqueda = searchTerm.toLowerCase();

          return valorString.includes(terminoBusqueda);
        });
      } else {
        // Filtrar por todas las columnas disponibles
        filtrados = catalogos.filter((record) => {
          return Object.keys(record).some((key) => {
            const valor = record[key];
            if (valor === null || valor === undefined) return false;

            const valorString = String(valor).toLowerCase();
            const terminoBusqueda = searchTerm.toLowerCase();

            return valorString.includes(terminoBusqueda);
          });
        });
      }
    }

    return filtrados;
  }, [catalogos, searchTerm, searchColumn, metadatos, user]); // Agregada dependencia de user

  // Opciones del selector de columnas - memoizado para evitar re-renders
  const columnOptions = useMemo(() => {
    return metadatos.map((col) => ({
      value: col.nombre,
      label: col.nombre.startsWith("SK_")
        ? "ID"
        : col.nombre.replace(/^(DX_|DN_|KN_)/, ""),
    }));
  }, [metadatos]);

  // Headers de la tabla - memoizados para evitar re-renders
  const tableHeaders = useMemo(() => {
    return metadatos.map((columna) => ({
      key: columna.nombre,
      label: columna.nombre.startsWith("SK_")
        ? "ID"
        : columna.nombre.replace(/^(DX_|DN_|KN_)/, ""),
      nombre: columna.nombre,
      tipo: columna.tipo,
    }));
  }, [metadatos]);

  // Función para cargar datos de la tabla
  const cargarDatos = useCallback(async () => {
    if (!nombreTabla) {
      setCatalogos([]);
      return;
    }

    try {
      setLoading(true);

      // Usar datos mock
      const datosMock = DATOS_MOCK[nombreTabla] || [];
      setCatalogos(datosMock);
    } catch (error) {
      console.error("Error al cargar datos:", error);
      setModalMessage(`Error al cargar datos: ${error.message}`);
      setModalType("error");
      setCatalogos([]);
    } finally {
      setLoading(false);
    }
  }, [nombreTabla]);

  // Cargar datos cuando cambia la tabla
  useEffect(() => {
    if (nombreTabla) {
      cargarDatos();
    }
  }, [nombreTabla, cargarDatos]);

  // Resetear búsqueda cuando cambia la tabla
  useEffect(() => {
    setSearchTerm("");
    setSearchColumn("");
  }, [nombreTabla]);

  // Mantener foco en el input de búsqueda durante la escritura
  useEffect(() => {
    if (
      searchInputRef.current &&
      searchTerm &&
      document.activeElement !== searchInputRef.current
    ) {
      // Solo restaurar foco si el input existe, hay texto, y no tiene foco actualmente
      const timeoutId = setTimeout(() => {
        if (searchInputRef.current && searchTerm) {
          searchInputRef.current.focus();
          // Mantener la posición del cursor al final
          searchInputRef.current.setSelectionRange(
            searchTerm.length,
            searchTerm.length
          );
        }
      }, 10);

      return () => clearTimeout(timeoutId);
    }
  }, [searchTerm]);

  useEffect(() => {
    const cargarMetadatos = async () => {
      if (!nombreTabla) {
        setMetadatos([]);
        setClavesForaneas({});
        return;
      }

      try {
        // Usar metadatos mock
        const metadatosMock = METADATOS_MOCK[nombreTabla] || [];
        setMetadatos(metadatosMock);
        
        // No necesitamos claves foráneas para este ejemplo
        setClavesForaneas({});
      } catch (error) {
        console.error("Error al cargar metadatos:", error);
        setMetadatos([]);
        setClavesForaneas({});
      }
    };

    cargarMetadatos();
  }, [nombreTabla]);

  const handleAddRecord = () => {
    if (!nombreTabla) {
      setModalMessage(
        "Debes seleccionar una tabla antes de agregar un registro."
      );
      setModalType("warning");
      return;
    }

    // Crear un objeto vacío con todas las columnas de la tabla
    const initialData = {};
    metadatos.forEach((col) => {
      // No incluir campos de ID ni auditoría
      if (
        !col.nombre.startsWith("SK_") &&
        !col.nombre.includes("UsuarioCreacion") &&
        !col.nombre.includes("FechaCreacion") &&
        !col.nombre.includes("UsuarioModificacion") &&
        !col.nombre.includes("FechaModificacion")
      ) {
        // Valores por defecto según tipo de dato
        if (col.nombre === "DN_ESTATUS_CODIGO") {
          initialData[col.nombre] = 1; // Activo por defecto como entero
        } else if (
          clavesForaneas[col.nombre] &&
          clavesForaneas[col.nombre].values.length > 0
        ) {
          // Para claves foráneas, usar el primer valor válido disponible
          initialData[col.nombre] = clavesForaneas[col.nombre].values[0].value;
        } else if (
          col.tipo.includes("int") ||
          col.tipo.includes("decimal") ||
          col.tipo.includes("numeric")
        ) {
          initialData[col.nombre] = 0;
        } else if (col.tipo.includes("bit")) {
          initialData[col.nombre] = false;
        } else if (col.tipo.includes("date") || col.tipo.includes("datetime")) {
          initialData[col.nombre] = "";
        } else {
          initialData[col.nombre] = "";
        }
      }
    });

    setEditingRecord(null);
    setFormData(initialData);
    setModalOpen(true);
  };

  const handleEditRecord = (record) => {
    // Normalizar valores del registro para el formulario
    const normalizedRecord = { ...record };

    // Mantener DN_ESTATUS_CODIGO como entero (0 o 1) para consistencia
    if (normalizedRecord.DN_ESTATUS_CODIGO !== undefined) {
      // Asegurar que se mantenga como entero
      normalizedRecord.DN_ESTATUS_CODIGO = Number(
        normalizedRecord.DN_ESTATUS_CODIGO
      );
    }

    // Convertir otros campos booleanos (tipo bit) si existen, pero NO DN_ESTATUS_CODIGO
    metadatos.forEach((col) => {
      if (
        col.tipo.includes("bit") &&
        col.nombre !== "DN_ESTATUS_CODIGO" &&
        normalizedRecord[col.nombre] !== undefined
      ) {
        normalizedRecord[col.nombre] =
          normalizedRecord[col.nombre] === 1 ||
          normalizedRecord[col.nombre] === true;
      }
    });

    setEditingRecord(record); // Usar el registro original
    setFormData(normalizedRecord);
    setModalOpen(true);
  };

  const handleCancelDelete = () => {
    setDeleteConfirmation({
      show: false,
      record: null,
      recordId: null,
      message: "",
      type: "info",
      textBtn1: "",
      textBtn2: "",
      btn1: null,
      btn2: null,
      colorBtn2: "",
    });
  };

  const handleSaveRecord = async () => {
    if (!nombreTabla) {
      setModalMessage("No hay tabla seleccionada");
      setModalType("warning");
      return;
    }

    if (metadatos.length === 0) {
      setModalMessage("No se pudieron cargar los metadatos de la tabla");
      setModalType("error");
      return;
    }

    try {
      // TESTING: Usar la variable para simular éxito o error
      if (!TESTING_SHOW_SUCCESS_MESSAGE) {
        throw new Error("No se pudo conectar con el servidor. Verifique su conexión a internet.");
      }
      
      // Simular guardado exitoso
      console.log("Guardando registro:", formData);
      
      // Cerrar el modal de formulario siempre
      setModalOpen(false);
      setEditingRecord(null);
      setFormData({});

      setModalMessage(
        editingRecord
          ? "Registro actualizado correctamente"
          : "Registro creado correctamente"
      );
      setModalType("success");
      
      // Recargar datos
      await cargarDatos();
    } catch (error) {
      console.error("Error al guardar:", error);
      
      // Cerrar el modal de formulario también en caso de error
      setModalOpen(false);
      setEditingRecord(null);
      setFormData({});
      
      setModalMessage(
        error.message || "Error al guardar el registro"
      );
      setModalType("error");
    }
  };

  // Función para obtener el nombre amigable de una columna
  const getNombreAmigable = (columnaNombre) => {
    if (columnaNombre.startsWith("SK_")) {
      return "ID";
    }
    return columnaNombre.replace(/^(DX_|DN_|KN_)/, "");
    // return columnaNombre.replace(/^(DX_|DN_|KN_)/, '').replace(/Dsc$/, '');
  };

  // Función para renderizar un campo de formulario dinámicamente
  const renderCampoDinamico = (columna) => {
    const nombreAmigable = getNombreAmigable(columna.nombre);
    const valor = formData[columna.nombre] || "";

    // Verificar permisos del usuario
    const isAdmin = user?.permisos?.includes("Admin_Catalogos");

    // No mostrar campos de ID (SK_) para usuarios no administradores
    if (columna.nombre.startsWith("SK_") && !isAdmin) {
      return null;
    }

    // No mostrar campos de auditoría
    if (
      columna.nombre.includes("UsuarioCreacion") ||
      columna.nombre.includes("FechaCreacion") ||
      columna.nombre.includes("UsuarioModificacion") ||
      columna.nombre.includes("FechaModificacion")
    ) {
      return null;
    }

    // Campo especial para estatus - SOLO para Admin_Catalogos
    if (columna.nombre === "DN_ESTATUS_CODIGO") {
      // Solo mostrar para usuarios con permisos de Admin_Catalogos
      if (!isAdmin) {
        return null;
      }

      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Estado del registro
          </label>
          <select
            value={valor === 1 ? "1" : "0"}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: parseInt(e.target.value),
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="1">Activo</option>
            <option value="0">Inactivo</option>
          </select>
        </div>
      );
    }

    // Campos de clave foránea - mostrar como select con valores válidos
    if (
      clavesForaneas[columna.nombre] &&
      clavesForaneas[columna.nombre].values.length > 0
    ) {
      const fkData = clavesForaneas[columna.nombre];
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable} ({fkData.referencedTable})
          </label>
          <select
            value={valor || ""}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: parseInt(e.target.value),
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            {fkData.values.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label} (ID: {option.value})
              </option>
            ))}
          </select>
          {fkData.error && (
            <p className="text-sm text-red-600 mt-1">
              Error al cargar opciones: {fkData.error}
            </p>
          )}
        </div>
      );
    }

    // Campos de texto
    if (
      columna.tipo.includes("varchar") ||
      columna.tipo.includes("nvarchar") ||
      columna.tipo.includes("text")
    ) {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <input
            type="text"
            value={valor}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: e.target.value,
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${""}`}
            placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
            maxLength={columna.longitudMaxima || undefined}
          />
        </div>
      );
    }

    // Campos numéricos
    if (
      columna.tipo.includes("int") ||
      columna.tipo.includes("decimal") ||
      columna.tipo.includes("numeric")
    ) {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <input
            type="number"
            value={valor}
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: columna.tipo.includes("int")
                  ? parseInt(e.target.value) || 0
                  : parseFloat(e.target.value) || 0,
              })
            }
            className={`w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 ${""}`}
            placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
          />
        </div>
      );
    }

    // Campos de fecha
    if (columna.tipo.includes("date") || columna.tipo.includes("datetime")) {
      return (
        <div key={columna.nombre}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {nombreAmigable}
          </label>
          <input
            type={
              columna.tipo.includes("date") &&
              !columna.tipo.includes("datetime")
                ? "date"
                : "datetime-local"
            }
            value={
              valor
                ? new Date(valor)
                    .toISOString()
                    .slice(
                      0,
                      columna.tipo.includes("date") &&
                        !columna.tipo.includes("datetime")
                        ? 10
                        : 16
                    )
                : ""
            }
            onChange={(e) =>
              setFormData({
                ...formData,
                [columna.nombre]: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      );
    }

    // Campos booleanos
    if (columna.tipo.includes("bit")) {
      return (
        <div key={columna.nombre}>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={valor === true || valor === 1}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  [columna.nombre]: e.target.checked,
                })
              }
              className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              {nombreAmigable}
            </span>
          </label>
        </div>
      );
    }

    // Campo por defecto (texto)
    return (
      <div key={columna.nombre}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {nombreAmigable}
        </label>
        <input
          type="text"
          value={valor}
          onChange={(e) =>
            setFormData({
              ...formData,
              [columna.nombre]: e.target.value,
            })
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder={`Ingrese ${nombreAmigable.toLowerCase()}`}
        />
      </div>
    );
  };

  return (
    <div className="app-container">
      <Header />
      <div className="main-container">
        <Sidebar />
        <main className="main-content p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Editor de Registros
                </h1>
                <p className="text-gray-600">
                  Edita registros de las tablas históricas
                </p>
              </div>
            </div>

            {/* Data Management Card */}
            <Card
              title={`Editor de Registros${
                nombreTabla ? `: ${nombreTabla}` : ""
              }`}
              subtitle="Selecciona la tabla, aplica filtros y edita los registros históricos"
              icon={FiDatabase}
            >
              {/* Filtros principales */}
              <div className="flex gap-4 mb-6 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modelo
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                      value={tipoTabla}
                      onChange={(e) => setTipoTabla(e.target.value)}
                    >
                      <option value="" disabled>
                        Seleccionar tipo
                      </option>
                      {tiposCatalogo.map((tipo) => (
                        <option key={tipo.id} value={tipo.id}>
                          {tipo.descripcion}
                        </option>
                      ))}
                    </select>
                    <FiDatabase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tabla
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                      value={nombreTabla}
                      onChange={(e) => setNombreTabla(e.target.value)}
                      disabled={!tipoTabla || tablasDisponibles.length === 0}
                    >
                      <option value="" disabled>
                        Seleccionar tabla
                      </option>
                      {tablasDisponibles.map((tabla) => (
                        <option key={tabla.nombre} value={tabla.nombre}>
                          {tabla.nombre}
                        </option>
                      ))}
                    </select>
                    <FiDatabase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Selector de columna para búsqueda */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar por columna
                  </label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 pl-10 pr-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                      value={searchColumn}
                      onChange={(e) => setSearchColumn(e.target.value)}
                      disabled={metadatos.length === 0}
                    >
                      <option value="" disabled>
                        Buscar por columna
                      </option>
                      {columnOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Input de búsqueda */}
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar registros
                  </label>
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Buscar registros..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                      autoComplete="off"
                      autoFocus={false}
                      spellCheck={false}
                    />
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={handleAddRecord}
                    className="px-4 py-3 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200"
                  >
                    <FiPlus className="w-4 h-4 inline mr-2" />
                    Agregar Registro
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <div className="overflow-x-auto max-h-96">
                  <table className="w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        {tableHeaders.map((header) => (
                          <th
                            key={header.key}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {header.label}
                          </th>
                        ))}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {loading ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center"
                          >
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                              <span className="ml-2 text-gray-500">
                                Cargando...
                              </span>
                            </div>
                          </td>
                        </tr>
                      ) : !nombreTabla ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            Seleccione una tabla para ver los registros
                          </td>
                        </tr>
                      ) : catalogosFiltrados.length === 0 &&
                        !searchTerm.trim() ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            No hay registros disponibles
                          </td>
                        </tr>
                      ) : catalogosFiltrados.length === 0 &&
                        searchTerm.trim() ? (
                        <tr>
                          <td
                            colSpan={tableHeaders.length + 1}
                            className="px-6 py-8 text-center text-gray-500"
                          >
                            {`No se encontraron registros que coincidan con "${searchTerm}"${
                              searchColumn
                                ? ` en la columna ${
                                    searchColumn.startsWith("SK_")
                                      ? "ID"
                                      : searchColumn.replace(
                                          /^(DX_|DN_|KN_)/,
                                          ""
                                        )
                                  }`
                                : ""
                            }`}
                          </td>
                        </tr>
                      ) : (
                        catalogosFiltrados.map((record, index) => {
                          // Determinar si el registro está inactivo
                          const isInactivo =
                            metadatos.some(
                              (col) => col.nombre === "DN_ESTATUS_CODIGO"
                            ) &&
                            (record.DN_ESTATUS_CODIGO === 0 ||
                              record.DN_ESTATUS_CODIGO === false);

                          return (
                            <motion.tr
                              key={record[tableHeaders[0]?.key] || index}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className={`transition-colors duration-200 ${
                                isInactivo
                                  ? "hover:bg-red-50 bg-red-25 opacity-70"
                                  : "hover:bg-gray-50"
                              }`}
                            >
                              {tableHeaders.map((header) => (
                                <td
                                  key={header.key}
                                  className={`px-6 py-4 whitespace-nowrap text-sm ${
                                    isInactivo
                                      ? "text-gray-500"
                                      : "text-gray-900"
                                  }`}
                                >
                                  {header.nombre === "DN_ESTATUS_CODIGO" ? (
                                    <span
                                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                        record[header.nombre] === true ||
                                        record[header.nombre] === 1
                                          ? "bg-green-100 text-green-800"
                                          : "bg-red-100 text-red-800"
                                      }`}
                                    >
                                      {record[header.nombre] === true ||
                                      record[header.nombre] === 1
                                        ? "Activo"
                                        : "Inactivo"}
                                    </span>
                                  ) : (
                                    record[header.nombre]
                                  )}
                                </td>
                              ))}
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleEditRecord(record)}
                                    className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-100 rounded transition-colors duration-200"
                                    title="Editar"
                                  >
                                    <FiEdit3 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </Card>
          </div>
        </main>
      </div>

      {/* Modales fuera de la estructura principal */}
      {/* Modal para agregar/editar */}
      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop"
            style={{
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
              zIndex: 10001,
            }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-hidden flex flex-col"
              style={{ zIndex: 10002 }}
              onClick={(e) => e.stopPropagation()} // Prevenir que el click en el modal cierre el modal
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingRecord
                    ? `Editar Registro - ${nombreTabla}`
                    : `Agregar Registro - ${nombreTabla}`}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                >
                  <FiX className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="space-y-4 pr-2">
                  {metadatos.length > 0 ? (
                    metadatos.map((columna) => renderCampoDinamico(columna))
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto mb-2"></div>
                      <p>Cargando estructura de la tabla...</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleSaveRecord()}
                  disabled={metadatos.length === 0}
                  className="flex-1 px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  {editingRecord ? "Actualizar" : "Agregar"}
                </button>
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  disabled={metadatos.length === 0}
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal de mensaje */}
      <ModalMessage
        isOpen={deleteConfirmation.show || !!modalMessage}
        onClose={() => {
          if (deleteConfirmation.show) {
            handleCancelDelete();
          } else {
            setModalMessage("");
            setModalType("info"); // Reset tipo al cerrar
          }
        }}
        message={
          deleteConfirmation.show ? deleteConfirmation.message : modalMessage
        }
        type={deleteConfirmation.show ? deleteConfirmation.type : modalType}
        textBtn1={
          deleteConfirmation.show ? deleteConfirmation.textBtn1 : "Aceptar"
        }
        textBtn2={
          deleteConfirmation.show ? deleteConfirmation.textBtn2 : undefined
        }
        btn1={() => {
          if (deleteConfirmation.show) {
            deleteConfirmation.btn1();
          } else {
            setModalMessage("");
            setModalType("info"); // Reset tipo al aceptar
          }
        }}
        btn2={
          deleteConfirmation.show
            ? () => {
                deleteConfirmation.btn2();
              }
            : undefined
        }
        allowBackgroundClose={true}
      />
    </div>
  );
};

export default EditorDeRegistros;
