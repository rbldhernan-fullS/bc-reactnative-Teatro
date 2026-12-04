# Informe de rescate — Teatro

| Dato | Valor |
|---|---|
| Slug | teatro |
| Entidad | Obra (/obras): director, duracion, genero |
| Inicio | 4/12/2026, 3:12:05 |
| Generado | 4/12/2026, 4:15:14 |
| XP / nivel | 1050 XP · 🏆 Leyenda de la demo |
| Insignias | 🧱 Maestro Flexbox, 📜 Domador de listas, 🧭 Navegante, 🐻 Oso de Zustand, 📡 Señal clara, 📝 Validador, 💾 Memoria de elefante, 🔐 Guardián de tokens, 👾 Cazajefes, 🎯 Francotirador, ⚡ Relámpago, 📓 Cronista |
| Jefe final | 2.5 min |
| Huella del código | be00685ec6ee2896 |
| API | 102 peticiones · 3 registros creados · 13 refresh |
| Variantes | 00001122 |

## Misiones

| # | Misión | Superada | Pistas |
|:---:|---|---|:---:|
| 1 | Tarjeta en forma | ✅ 4/12/2026, 3:32:39 (min 21) | 0 |
| 2 | Lista y buscador | ✅ 4/12/2026, 3:37:50 (min 26) | 0 |
| 3 | Rutas perdidas | ✅ 4/12/2026, 3:43:16 (min 31) | 0 |
| 4 | Estrella rebelde | ✅ 4/12/2026, 3:47:56 (min 36) | 0 |
| 5 | Datos frescos | ✅ 4/12/2026, 3:53:09 (min 41) | 0 |
| 6 | Formulario blindado | ✅ 4/12/2026, 3:59:29 (min 47) | 0 |
| 7 | Memoria de favoritos | ✅ 4/12/2026, 4:03:35 (min 52) | 0 |
| 8 | Sesión inmortal | ✅ 4/12/2026, 4:09:17 (min 57) | 0 |
| 👾 | Jefe final: la API hostil | ✅ 4/12/2026, 4:14:13 (min 62) | 0 |

## Bitácora

> Escribe al menos 15 palabras por misión, con tus palabras y con datos de tu app
> (tu entidad, tus campos, lo que viste). Menciona algo de tu dominio: `obras`,
> `director`, `duracion` o `genero`. Las líneas que empiezan con ">" no cuentan.

### Misión 1

> ¿Qué propiedad de Flexbox estaba mal y cómo se veía la tarjeta antes y después?

En las tarjetas de las obras, la estrella aparecía debajo de los datos porque flexDirection estaba en 'column'. Al cambiarlo a 'row', la estrella quedó al lado de los datos en la misma fila.

### Misión 2

> ¿Qué fallaba en la lista o el buscador y por qué importa la key?

Dos obras compartían nombre entonces dentro de ListaScreen exactamente en la liena 51 estaba keyExtractor={(item) => item.nombre} y lo cambie a keyExtractor={(item) => String(item.id)} lo que cambia la clave de cada tarjeta para que use su identificador único. 

### Misión 3

> ¿Qué error de navegación encontraste y cómo lo detectaste?

TypeScript detectó que Detalle desconocía el identificador de las obras en la linea 5 habia un bloque de codigo el caul era export type InicioStackParamList = {
  Lista: undefined;
  Detalle: undefined;
};. Entonces declaré el parámetro numérico y abrí dos fichas diferentes con: Detalle: { id: number };.



### Misión 4

> ¿Por qué la estrella no reaccionaba (o reaccionaba mal)? ¿Qué regla de Zustand se rompía?

Al marcar obras la estrella tardaba en cambiar por state.ids.push(id);
return { ids: state.ids }; entonces el arreglo nuevo fue: return { ids: [...state.ids, id] }; reemplazando esas dos lineas y comprobé que cada estrella respondía inmediatamente.


### Misión 5

> ¿Qué hacía mal TanStack Query y cómo lo comprobaste?

dentro de onSuccess: () => {}, casi la linea 29 se ecnotnro eta callback vacia pero después de crear una obra invalidé la consulta de obras aplicando: onSuccess: () => queryClient.invalidateQueries({ queryKey: claves.todos }), y comprobé que el título apareció sin recargar la cartelera.





### Misión 6

> ¿Qué dejaba pasar el formulario? Escribe el registro que creaste.

Busque el Controller que contiene name="duracion" con un textinput con keyboardType="numeric" y reemplaze onChangeText={onChange} casi en la linea 69 por onChangeText={(texto) => {
  const entrada = texto.trim();
  onChange(entrada === '' ? undefined : Number(entrada));
}}. Convirtiendo la duración a número y creé la obra El telón azul, de género Drama, con setenta y cinco minutos.

### Misión 7

> ¿Por qué se perdían los favoritos al recargar?

El almacenamiento de favoritos ya está configurado en la liena 15 con el siguiente codigo:   React.useEffect(() => {
    useFavoritos.getState().limpiar();
  }, []);. El fallo ocurre al arrancar la app, cuando este efecto ordena vaciar la selección. entoces la aplicación borraba mis obras favoritas al iniciar. Eliminé esa limpieza y comprobé que la selección sobrevivía al recargar. 

### Misión 8

> Describe el flujo 401 → refresh → reintento tal como lo viste en tu API.

Al consultar obras vi un 401 la aplicación renovó el token y repitió la petición sin pedirme iniciar sesión nuevamente. Busqeu en return axios(original); después de await saveTokens(nuevos); y cambie return api(original); porque repite la petición con el cliente general de Axios ya que el interceptor lee el token vigente con la instancia api. 

### Misión 9

> Jefe final: ¿qué hiciste para que tu app resistiera la API hostil?

Activé los reintentos automáticos en el bloque de const queryClient tve que cambiar retry: false por retry: 3. y observé cómo la consulta de obras se recuperó tras un error temporal del servidor.

Sello: e8bab5b733fac8e22b5b3dfc8e7af614
