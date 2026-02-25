import { userModel } from "../../infrastructure/models/userModel.js";
import bcrypt from "bcryptjs";
import { generateJWT } from "../../infrastructure/utils/jwtUtils.js";

export const loginService = async (email: any, password: any) => {

  // ===== Either (Corregido con chain) =====
  const Right = (x: any) => ({
    map: (f: any) => Right(f(x)),
    chain: (f: any) => f(x), // Ejecuta la función y devuelve el nuevo Either [2]
    fold: (_: any, g: any) => g(x),
  });

  const Left = (x: any) => ({
    map: (_: any) => Left(x),
    chain: (_: any) => Left(x), // Ignora la función y propaga el error [4]
    fold: (f: any, _: any) => f(x),
  });
  // ===== Maybe =====
  const Maybe = (value: any) => ({
    map: (f: any) => (value == null ? Maybe(null) : Maybe(f(value))),
    getOrElse: (d: any) => (value == null ? d : value),
    isNothing: () => value == null,
  });

  // ===== IO (async-safe minimal) =====
  const IO = (effect: any) => ({
    run: effect,
    map: (f: any) => IO(async () => f(await effect())),
    chain: (f: any) => IO(async () => await f(await effect())),
  });

  // ===== Task (Lazy Async Monad) =====
  const Task = (fork: any) => ({
    fork,
    map: (f: any) => Task((resolve: any, reject: any) => fork((x: any) => resolve(f(x)), reject)),
    chain: (f: any) => Task((resolve: any, reject: any) => fork((x: any) => f(x).fork(resolve, reject), reject)),
  });

  // Helper para convertir Promesas en Tasks
  const fromPromise = (promiseFn: any) => Task((resolve: any, reject: any) =>
    promiseFn().then(resolve).catch(reject)
  );

  // ==== ERRORES ====
  const errorMaybeUser = () => "No existe el usuario";
  const errorEitherPassword = () => "La contraseña es incorrecta";
  // ===== DB =====
  const getUserWithMaybe = async () => {
    const user = await userModel.findOne({ email: email }).exec();
    return Maybe(user);
  };

  // ==== GENERATE JWT =====
  const jwtAction = (user: any) => generateJWT(user._id);

  // ==== VALIDATE PASSWORD ====
  const validatedPasswordAction = async (user: any) =>
    bcrypt.compare(password, user.password.toString());

  const validatedPasswordWithEither = (isValid: boolean) =>
    isValid ? Right("ok") : Left(errorEitherPassword());
  // ===== Acciones envueltas en Task =====
  const getUserTask = (email: any) => fromPromise(() =>
    userModel.findOne({ email }).exec()
  ).map(Maybe); // El resultado será un Task<Maybe<User>>

  const validatePasswordTask = (user: any, password: any) => fromPromise(() =>
    bcrypt.compare(password, user.password.toString())
  );

  // ==== FUNCIONES PARA EL PIPELINE ====
  const extractUser = (maybeUser: any) =>
    maybeUser.isNothing() ? Left(errorMaybeUser()) : Right(maybeUser.getOrElse(null));

  const formatResponse = (either: any) =>
    either.fold(
      (err: any) => ({ error: err }),
      (jwt: any) => ({ jwt })
    );

  // ===== PIPELINE =====
  const authenticatedUserWithIO = () =>
    IO(() => getUserTask(email)) // Retorna un IO que contiene un Task
      .chain(async (userTask: any) => {
        // Ejecutamos el Task para obtener el MaybeUser
        return new Promise((resolvePipe) => {
          userTask.fork(async (maybeUser: any) => {
            const userEither = extractUser(maybeUser);

            // Si el usuario existe (Right), validamos la contraseña con otro Task
            const finalEither = await userEither.chain(async (user: any) => {
              return new Promise((resValid: any) => {
                validatePasswordTask(user, password).fork((isValid: any) => {
                  resValid(validatedPasswordWithEither(isValid).map(() => generateJWT(user._id)));
                }, (err: any) => resValid(Left(err)));
              });
            });

            resolvePipe(finalEither);
          }, (err: any) => resolvePipe(Left(err)));
        });
      })
      .map(formatResponse)
      .run();

  return authenticatedUserWithIO();
};
