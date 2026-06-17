declare module '@jscad/stl-serializer' {
  type SerializeOptions = {
    binary?: boolean
  }

  export function serialize(
    options: SerializeOptions,
    geometry: unknown,
  ): Array<string | ArrayBuffer | Uint8Array>
}





