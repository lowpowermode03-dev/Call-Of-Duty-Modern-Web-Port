struct Globals {
  view_projection: mat4x4<f32>,
};

@group(0) @binding(0)
var<uniform> globals: Globals;

struct VertexInput {
  @location(0) position: vec3<f32>,
  @location(1) color: vec3<f32>,
};

struct VertexOutput {
  @builtin(position) clip_position: vec4<f32>,
  @location(0) color: vec3<f32>,
  @location(1) @interpolate(flat) face_tint: f32,
};

@vertex
fn vertex_main(input: VertexInput) -> VertexOutput {
  var output: VertexOutput;
  output.clip_position = globals.view_projection * vec4<f32>(input.position, 1.0);
  output.color = input.color;
  output.face_tint = 1.0;
  return output;
}

@fragment
fn fragment_main(input: VertexOutput) -> @location(0) vec4<f32> {
  let directional = 0.72 + 0.28 * max(dot(normalize(vec3<f32>(0.35, 0.85, 0.4)), vec3<f32>(0.0, 1.0, 0.0)), 0.0);
  return vec4<f32>(input.color * directional * input.face_tint, 1.0);
}
