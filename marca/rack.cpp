struct Point { float x, y; };
struct Face { float color, count; Point p[4]; };
static Face faces[180];
static int used;
static float lift;
static Point project(float x, float y, float z) {
    return {222.f + .97f*x - .73f*y, 215.f + .32f*x + .36f*y - z - lift};
}
static void face(int color, Point a, Point b, Point c, Point d) {
    faces[used++] = {(float)color, 4, {a,b,c,d}};
}
static void top(int color,float x,float y,float w,float d,float z) {
    face(color,project(x,y,z),project(x+w,y,z),project(x+w,y+d,z),project(x,y+d,z));
}
static void front(int color,float x,float y,float w,float z,float h) {
    face(color,project(x,y,z),project(x+w,y,z),project(x+w,y,z+h),project(x,y,z+h));
}
extern "C" int frame(float seconds) {
    used=0;
    for(int layer=0; layer<3; ++layer) {
        float phase=seconds/7.f;
        phase-=int(phase);
        float wave=phase*phase*(1-phase)*(1-phase)*16.f;
        lift=layer*7.f*wave;
        float z=layer*44.f;
        front(1,-96,61,192,z,24);
        face(2,project(96,-61,z),project(96,61,z),project(96,61,z+24),project(96,-61,z+24));
        top(layer==2?4:3,-96,-61,192,122,z+24);
        for(int j=0;j<15;++j) {
            top(5,-76+j*6,-42,2.5f,64,z+24.1f);
            front(5,-79+j*5,61.2f,2,z+7,8);
        }
        front(4,58,61.2f,12,z+9,4);
        front(6,75,61.2f,6,z+9,4);
        top(1,56,19,25,14,z+24.1f);
        top(4,60,23,15,2,z+24.2f);
    }
    return used;
}
extern "C" Face* geometry() { return faces; }
