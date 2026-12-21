# Tatame Plan para Android

O app é o `index.html` da raiz, empacotado com o Capacitor.

## Gerar o APK

Precisa de Node 24, Java 21 e Android SDK (plataforma 37).

```bash
npm install
npm run apk
```

O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`. Ele é assinado
com a chave de debug da máquina que compilou; para atualizar um APK feito em outra
máquina, desinstale o anterior antes.
