# Objetivo
Es un login simple en el que la authenticación es por medio de jwt, sin doble autenticación, realizado con la intención de aprender más sobre autenticación, jwt, cokies y programación funcional.
Desde un ejemplo simple me puedo centrar en los temas que me falta practicar.
Lo hiré complejisando (mejorando) de a poco, viendo como escala la arquitectura, en cada versión habrá mayor seguridad, agregando doble autenticación, reglas en los headers, hasta llegar a un auth 0.
En el mismo aplico conocimientos de programación funcional sobre monadas, creando mis propias funciones más conocidas de patrones de diseño funcional, por ejemplo la monada Either, Maybe, Task e IO.
Eso está implementado en el archivo Login Service. Tuve el cuidado de que cada función sea atomica, y concervando la mayor pureza de funciones, en las que implica una dependencia, las envuelvo en mis monadas.

# Si quieres correrlo en tu computadora simplemente haz estos comandos:
==== necesitas tener instalado docker-compose y docker ====
docker-compose up
npm install
npm run build
npm run dev

# luego puedes probar estos endpoints:
localhost:3000/api/register
con un body { "username" : "user nameEjemplo", "email" : "emailEjemplo", "password": "passwordEjemplo" }
localhost:3000/api/login
con un body { "email" : "emailEjemplo", "password": "passwordEjemplo" }
localhost:3000/api/user
sin body, solo comprueba que estes mandando la cookie automaticamente  que se genero con login en el header.

==== TODO: ====
# Agregar test unitarios simples
# Realizar una daggerización para que lo corras más facilmente en tu computadora.
# Refactorizar para tener una separación de responsabilidades más clara, y separar las dependencias mediente interfaces.

Una vez realizado eso el primer objetivo es agregar docler autenticación, mejor manejo de caché y algunas medidas de seguridad utilizadas comunmente. 
Preferentemente se elige utilizar login mediente herramientas conocidas de terceros como Oauth2 u Oauth0.
Pero yo lo hago meramente para entender esas herramientas en profundidad desde los inicios de la autenticación y autorización
Cabe destacar que aqui solo realizo la autenticación y mantengo la seción activa mediente cookies, falta autorización.
