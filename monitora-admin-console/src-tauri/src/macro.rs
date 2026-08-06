
#[macro_export]
macro_rules! comando {
  
    (
        $(#[$meta:meta])*
        pub async fn $nome:ident ( $($arg:ident : $tipo:ty),* $(,)? ) -> Result<$ok:ty, $err:ty> $corpo:block
    ) => {
        $(#[$meta])*
        #[tauri::command]
        pub async fn $nome ( $($arg : $tipo),* ) -> Result<$ok, $err> {
            log::debug!("→ {}", stringify!($nome));
            let resultado: Result<$ok, $err> = async move $corpo.await;
            match &resultado {
                Ok(_) => log::debug!("← {} ok", stringify!($nome)),
                Err(erro) => log::warn!("← {} falhou: {:?}", stringify!($nome), erro),
            }
            resultado
        }
    };

    (
        $(#[$meta:meta])*
        pub fn $nome:ident ( $($arg:ident : $tipo:ty),* $(,)? ) -> Result<$ok:ty, $err:ty> $corpo:block
    ) => {
        $(#[$meta])*
        #[tauri::command]
        pub fn $nome ( $($arg : $tipo),* ) -> Result<$ok, $err> {
            log::debug!("→ {}", stringify!($nome));
            let resultado: Result<$ok, $err> = (move || $corpo)();
            match &resultado {
                Ok(_) => log::debug!("← {} ok", stringify!($nome)),
                Err(erro) => log::warn!("← {} falhou: {:?}", stringify!($nome), erro),
            }
            resultado
        }
    };

   
    (
        $(#[$meta:meta])*
        pub fn $nome:ident ( $($arg:ident : $tipo:ty),* $(,)? ) -> $ret:ty $corpo:block
    ) => {
        $(#[$meta])*
        #[tauri::command]
        pub fn $nome ( $($arg : $tipo),* ) -> $ret {
            log::debug!("→ {}", stringify!($nome));
            let resultado: $ret = (move || $corpo)();
            log::debug!("← {} concluído", stringify!($nome));
            resultado
        }
    };
}