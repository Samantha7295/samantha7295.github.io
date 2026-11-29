export const pondVertexShader = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_position.x * .5 + .5, .5 - a_position.y * .5);
  gl_Position = vec4(a_position, 0., 1.);
}`;

export const pondFragmentShader = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_painting;
uniform vec2 u_size;
uniform vec2 u_image;
uniform float u_time;
uniform float u_motion;
uniform float u_pixel;
uniform vec4 u_reading;
uniform vec3 u_wake[24];
uniform vec3 u_ripples[8];
uniform vec4 u_plants[12];

void main() {
  float aspect = u_size.x / u_size.y;
  float imageAspect = u_image.x / u_image.y;
  vec2 cover = vec2(min(1., aspect/imageAspect), min(1., imageAspect/aspect));
  vec2 uv = (v_uv-.5)*cover+.5;
  vec2 metric = u_size / min(u_size.x, u_size.y);
  vec2 p = v_uv * metric;
  float t = u_time;
  // Low-amplitude intersecting currents keep reflection contours quietly alive.
  vec2 current = vec2(
    sin(uv.y*37.+t*.7)+.45*sin(uv.x*51.-uv.y*17.-t*.48),
    cos(uv.x*32.-t*.55)+.4*sin(uv.y*61.+uv.x*12.+t*.38)
  ) * .0035;
  vec2 disturbed = vec2(0.);
  float light = 0.;
  for (int i=0; i<24; i++) {
    vec3 wake = u_wake[i];
    if (wake.z < 0. || wake.z > 1.6) continue;
    vec2 delta = p-wake.xy*metric;
    float d = length(delta);
    float age = wake.z;
    float active = step(0., age) * (1.-step(1.6, age));
    float envelope = exp(-d*d/ .012) * exp(-age*2.) * active;
    vec2 direction = delta / max(d,.001);
    disturbed += direction * sin(d*65.-age*7.) * envelope * .005;
    light += pow(max(0.,cos(d*65.-age*7.)), 5.) * envelope * .012;
  }
  for (int i=0; i<8; i++) {
    vec3 ripple = u_ripples[i];
    if (ripple.z < 0. || ripple.z > 3.5) continue;
    vec2 delta = p-ripple.xy*metric;
    float d = length(delta);
    float age = ripple.z;
    float active = step(0.,age) * (1.-step(3.5,age));
    float front = d-age*.48;
    float wave = sin(front*65.) * exp(-front*front/ .008);
    float fade = exp(-age*.65)*active*smoothstep(0.,.15,age);
    disturbed += delta/max(d,.001) * wave * fade * .004;
    light += pow(max(0.,cos(front*65.)),4.) * exp(-front*front/.008)*fade*.018;
  }
  for (int i=0; i<12; i++) {
    vec4 plant = u_plants[i];
    if (plant.z <= 0.) continue;
    vec2 delta = p-plant.xy*metric;
    float d = length(delta);
    float edge = d-plant.z;
    float envelope = exp(-edge*edge/.003);
    float phase = edge*95.-t*2.5+float(i);
    disturbed += delta/max(d,.001)*sin(phase)*envelope*(.0015+plant.w*.006);
    light += pow(max(0.,cos(phase)),8.)*envelope*(.012+plant.w*.025);
  }
  // Reflections travel in a second current, separately from the deep pigments.
  vec2 offset = current+disturbed;
  vec2 reflectionFlow = vec2(sin(uv.y*19.+t*.45),cos(uv.x*23.-t*.5))*.004;
  vec3 original = texture2D(u_painting, uv).rgb;
  float highlight = smoothstep(.06,.23, min(original.r, original.g)-original.b*.35);
  uv += (offset+reflectionFlow*highlight)*cover*u_motion;
  vec3 color = texture2D(u_painting, clamp(uv,vec2(.001),vec2(.999))).rgb;
  // Lift the painted pale contours without washing out the deep blue pigments.
  float reflection = smoothstep(.35,.68, min(color.r,color.g));
  color = mix(color, vec3(.86,.96,.98), reflection*.16);
  color = mix(color,vec3(.91,.99,1.),clamp(light,0.,.25)*u_motion);
  // A quiet lift in the water pigments, preserving blue depth and moving reflection detail.
  vec2 pool = (v_uv + offset * u_motion - u_reading.xy) / max(u_reading.zw, vec2(.001));
  float contour = length(pool) + sin(uv.y*43.+t*.24*u_motion)*.045 + sin(uv.x*31.-t*.18*u_motion)*.035;
  float sunlight = (1.-smoothstep(0.,1.35,contour))*.36*u_pixel;
  vec3 shallow = min(vec3(1.), color * .94 + vec3(.12,.16,.18));
  color = mix(color, shallow, sunlight);
  if (u_pixel > .5) color = floor(color * 16. + .5) / 16.;
  gl_FragColor = vec4(color,1.);
}`;
