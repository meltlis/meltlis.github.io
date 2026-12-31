window.MELTLIS_POSTS = [
  {
    "slug": "apb-gs-gi",
    "date": "2025.11 — 至今",
    "group": "graphics",
    "cat": "图形学 · Vulkan 实时渲染",
    "title": "可重光照 3DGS 实时全局光照渲染器",
    "summary": "基于 C++ / Vulkan 1.3 / GLSL 构建支持完整路径追踪与实时多跳 GI 的独立渲染器；设计共享 BLAS 与反照率解耦的拉格朗日逐高斯辐照度缓存，RTX 4090 1080p 下 201 万高斯场景达 105–109 FPS。",
    "url": "post.html?slug=apb-gs-gi",
    "highlight": true,
    "video": "video/apb-gs-card.mp4",
    "poster": "image/apb-gs/poster.jpg",
    "toc": [
      {
        "id": "apb-sec-1",
        "text": "实机交互演示",
        "level": 2
      },
      {
        "id": "apb-sec-2",
        "text": "混合计算与路径追踪管线",
        "level": 2
      },
      {
        "id": "apb-sec-3",
        "text": "加速结构与拉格朗日缓存",
        "level": 2
      },
      {
        "id": "apb-sec-4",
        "text": "时空重建与实时性能",
        "level": 2
      }
    ],
    "html": "<p><strong>核心开发 · Vulkan 实时端（2025.11 — 至今）</strong>。基于 C++、Vulkan 1.3 与 GLSL 构建支持完整路径追踪与实时全局光照（GI）的可重光照 3D Gaussian Splatting 独立渲染器。</p>\n<h2 id=\"apb-sec-1\">实机交互演示</h2>\n<figure class=\"diagram-box video-box\"><video controls playsinline preload=\"none\" poster=\"image/apb-gs/poster.jpg\" src=\"video/apb-gs-gi.mp4\"></video><figcaption>可重光照 3DGS 实时全局光照渲染器实机录制（1080p 1× 实时捕获：近场面积光拖拽、资产在线替换与刚体交互、材质实时修改及大规模场景多光源夜景 GI）</figcaption></figure>\n<h2 id=\"apb-sec-2\">混合计算与路径追踪管线</h2>\n<ul class=\"prose-list\">\n<li>基于 <strong>C++ / Vulkan 1.3 / GLSL</strong> 构建支持完整路径追踪与实时 GI 的独立渲染器；</li>\n<li>以分块 <strong>Compute Shader</strong> 实现软主光线光栅化与运动矢量（Motion Vector）导出；</li>\n<li>结合 <strong>Inline Hardware Ray Query</strong> 追踪 3DGS 硬件加速结构，实时计算动态软阴影与多跳间接光；</li>\n<li>采用分层 <strong>RIS-NEE</strong> 与漫反射–GGX 重要性采样查询辐照度缓存。</li>\n</ul>\n<h2 id=\"apb-sec-3\">加速结构与拉格朗日缓存</h2>\n<ul class=\"prose-list\">\n<li><strong>共享 BLAS 与轻量 TLAS 更新</strong>：C++ 端管理 Vulkan 光追加速结构，多高斯共享单一 BLAS，刚体平移与旋转仅更新 TLAS，免去几何重建开销；</li>\n<li><strong>反照率解耦的拉格朗日逐高斯辐照度缓存</strong>：缓存随刚体实例协同运动，运动物体完整保留光照历史，且支持实时修改反照率（Albedo）与粗糙度（Roughness）免重建 BVH。</li>\n</ul>\n<figure class=\"diagram-box\"><img src=\"image/apb-gs/jade-dragon.jpg\" alt=\"实时修改反照率与粗糙度并保持多跳间接光照（205 万高斯，98 FPS）\" loading=\"lazy\"><figcaption>实时修改反照率与粗糙度并保持多跳间接光照与刚体交互（205 万高斯，98 FPS）</figcaption></figure>\n<h2 id=\"apb-sec-4\">时空重建与实时性能</h2>\n<ul class=\"prose-list\">\n<li><strong>多跳 GI 时空滤波</strong>：GLSL 实现多跳 GI 跨帧累积，以 <strong>SVGF</strong> 与 <strong>TAA</strong> 抑制动态阴影噪点及刚体运动拖影；</li>\n<li><strong>交互场景性能</strong>：RTX 4090 1080p 下，201 万高斯场景（Pavilion）达 <strong>105–109 FPS</strong>（环境光与面光源，刚体运动交互下保持 <strong>86 FPS</strong>，显存占用 2.16 GiB）；</li>\n<li><strong>基准对比</strong>：Mip-NeRF 360 数据集平均 <strong>104.9 FPS</strong> / 3.13 GiB 显存，较 <strong>GS-IR</strong>（CVPR 2024，15.9 FPS）快 <strong>6.6×</strong>，同平台较 <strong>3DGS-GI</strong>（TVCG 2026）同类随机光追快 <strong>2.0–3.2×</strong>。</li>\n</ul>\n<figure class=\"diagram-box\"><img src=\"image/apb-gs/garden-night-gi.jpg\" alt=\"Mip-NeRF 360 Garden（441 万高斯）多光源夜景实时 GI 与间接光分屏对比（90 FPS）\" loading=\"lazy\"><figcaption>Mip-NeRF 360 Garden（441 万高斯）多光源夜景实时 GI 与 5× 间接光分屏对比（90 FPS）</figcaption></figure>"
  },
  {
    "slug": "piccolo",
    "cover": "image/piccolo/cb8d6971235fc3d0f70a7394da52b1aa.png",
    "date": "2026-04-01",
    "group": "graphics",
    "cat": "图形学 · 引擎开发",
    "title": "macOS 上的 Piccolo 引擎点光源实现",
    "summary": "排查 MoltenVK 管线限制，重写 6 面视锥深度渲染，恢复动态点光源阴影。",
    "url": "post.html?slug=piccolo",
    "toc": [
      {
        "id": "sec-1",
        "text": "起因",
        "level": 2
      },
      {
        "id": "sec-2",
        "text": "开始解决",
        "level": 2
      },
      {
        "id": "sec-3",
        "text": "Shadow",
        "level": 2
      },
      {
        "id": "sec-4",
        "text": "Dual Paraboloid Mapping and Geometry shader",
        "level": 2
      }
    ],
    "html": "<p>在mac上爆改Piccolo使之恢复阴影。</p>\n<h2 id=\"sec-1\">起因</h2>\n<p>Piccolo引擎————GAMES104推出的开源游戏引擎，作为一个学习游戏引擎技术的游乐场，提供了Windows，Linux，MacOS的构建版本————原本应该是这样的。但是在M系列芯片的Mac上却会有构建失败的问题。 参考 <a href=\"https://github.com/BoomingTech/Piccolo/pull/509\" target=\"_blank\" rel=\"noopener\">https://github.com/BoomingTech/Piccolo/pull/509</a> 解决了构建失败的问题后，MacOS版本的Piccolo却会出现一个新的问题：没有阴影。 <figure class=\"diagram-box\"><img src=\"image/piccolo/cb8d6971235fc3d0f70a7394da52b1aa.png\" alt=\"图源issue页面原图\" loading=\"lazy\"><figcaption>图源issue页面原图</figcaption></figure> 起初我以为是我操作有误出现了这样的问题，后来发现这并非个例。</p>\n<h2 id=\"sec-2\">开始解决</h2>\n<p>查看vulkan相关的设置。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CPP</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#if defined(__GNUC__) &amp;&amp; defined(__MACH__)\n      m_enable_point_light_shadow = false;\n  #else\n      m_enable_point_light_shadow = true;\n  #endif</code></pre></div>\n<p>cpp 在引擎最开始的设置当中，检测到为mac设备就会强制把点光源阴影给设置成false，也就是关掉，既然如此，那我就先设置成true试试。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CPP</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#if defined(__GNUC__) &amp;&amp; defined(__MACH__)\n      m_enable_point_light_shadow = true;\n  #else\n      m_enable_point_light_shadow = true;\n  #endif</code></pre></div>\n<p>cpp 于是就报错了。 然后就开始寻找更深层的原因：为什么mac就不可以启动点光源阴影。</p>\n<h2 id=\"sec-3\">Shadow</h2>\n<p>首先我们来回顾一下现代游戏引擎中的点光源阴影是怎么实现的： <figure class=\"diagram-box\"><img src=\"image/piccolo/image.png\" alt=\"GAMES202\" loading=\"lazy\"><figcaption>GAMES202</figcaption></figure> 现代游戏的点光源阴影生成，是一个2-pass Algorithm。首先，我们从点光源出发渲染一张深度图。到了渲染画面的时候，从人眼（也就是摄像机）出发，直到shading point，我们获取shading point到光源的距离，用这个距离与之前获取的深度图进行对比，也就是光源朝shading point进行采样。如果对应的深度小于这个距离，就意味着光源到着色点中间有阻挡，自然也就产生了阴影。这就是最基本的Shadow mapping。</p>\n<p>前面我们提到了，我们需要获取一张深度图，从而来存储点光源到shading point之间障碍物（或者没有）的距离。很朴素的想法就是，用一个正方体来包裹住点光源，然后用正方体的每个面代表对应方向点光源映射的深度图。然而在Piccolo中，Shadow mapping的绘制采用了一种取巧的方法，但正是这种方法导致了Piccolo在mac当中绘制阴影的失效。</p>\n<h2 id=\"sec-4\">Dual Paraboloid Mapping and Geometry shader</h2>"
  },
  {
    "slug": "suisuinian",
    "date": "2026-03-21",
    "group": "notes",
    "cat": "随笔",
    "title": "碎碎念",
    "summary": "读研半年后的阶段记录：图形学课题进展与日常想法。",
    "url": "post.html?slug=suisuinian",
    "toc": [
      {
        "id": "sec-1",
        "text": "正文",
        "level": 2
      }
    ],
    "html": "<p>开始读硕士研究生后，很久没有更新blog了，写一篇文章总结一下。</p>\n<h2 id=\"sec-1\">正文</h2>\n<p>已经快读了半年研究生了，半年发生的变化远远超出了我原本的预计。说到变化，桌上的电子设备增添了一些，棉花娃娃也买了几只，也开始断断续续地坚持锻炼了。年下来说是有所进步，但是成果一览依旧空空如也。科研与工程都没有突破，半年时光零产出也让我有些怀疑：我到底有没有走在正确的道路上？</p>\n<p>原本的计划许多没有实现。GAMES104的引擎还是崭新出场，GAMES202在结束Ambient illumination也陷入了停滞（至少我搞明白了球谐函数，对科研还是有那么点用处）。原本科研并没有在我的计划内，但是回过头来我已经花了很多时间在3DGS上了。</p>\n<p>我对3DGS的看法也一直在变。我一度认为3DGS除了水论文意外很难有所作为，一度又认为3DGS就是未来的渲染方向。我对3DGS的看法随着学习也持续变化着，某种意义上也算对3DGS的理解越来越深刻了。</p>\n<p>这半年我的工作方式也变化了好多。一年前，我还对着HEXO的文档部署我的BLOG，在GOOGLE上寻找经验贴一步步对着配置github pages来自动化部署BLOG。半年以后，我就不再看文档了，有什么问题直接找ChatGPT，让其对照相关文档来给我建议。而今天，我把BLOG迁移到了HUGO，我则直接给了codex github仓库地址，然后输入命令：帮我把BLOG迁移到模版上，然后就去看异灵术直播了。在老师输了几把之后，一看博客就迁移完成了。</p>\n<p>LLM彻底改变了我的工作方式，变化来的太多太快，agent还没搞明白，skill 、claw又来了（虽然它们有诸多共通之处）。作为相关从业人员，我对LLM的看法如3DGS一样，LLM神了，LLM区了。如今我坚定地认为：LLM一定会改变无数行业的工作范式。LLM虽然无法完全替代人，但是不用LLM的人就像忍界大战中还在跟狗合体一样。</p>\n<p>我曾经以为，我好好磨练代码能力，努力钻研一个方向，深挖技术，将来一定会有不错的工作。但我现在却常常自我怀疑。到底要不要去钻研代码细节？哪些工作是交给LLM就可以的，哪些是一定要我做的？我闲暇的时候会看所谓的“Claude Code最佳实践”，大部分都是废话和垃圾，但是还是有一些精品：比如胡渊明在知乎上《如何给10个Claude Code打工》，着实启发我太多。</p>\n<p>我曾经把LLM当作网页上的聊天机器人来用，有什么问题复制粘贴到web界面来问，然后在复制粘贴回去。我以前认为这样就是最好的，安全可控，copilot之类的agent不稳定，反而会在code review和debug上耽误更多的时间。但是当我使用了codex情况发生了改变。我可以为其设置一整套工作流，帮我完成代码构建，编译运行，闭环测试的一整套流程，甚至还可以记录犯下的错误，让其以后避免（比我聪明），实在是好用的太过分了。有了LLM之后，开发人员如同摩西获赐权杖，获得了如分红海之伟力，我是这么认为的。</p>\n<p>我现在处于一个变化的年代，也许每天都会对“是不是马上要被淘汰了”而忧心忡忡。范式的转移如一辆向前的列车，谁也不知道这辆列车驶向哪里，也不知道会在哪里停下。但是这辆列车是无法阻挡的，积极拥抱变化，思考接下来怎么做，可能会是一个长期命题。</p>\n<p>半年以来，我的各种课程论文与报告都少不了LLM的“深度参与”。只有这篇文章是完全由我自己写出来的，但却处处充满了LLM。或许就是这样，接下来的时代就是充满了LLM，正如十年前充满了移动互联网一样。作为相关专业的研究生，在第一线感受到变化，是幸运的事也是不幸的事，兴奋与焦虑都是存在的。千言万语汇成一句话：拥抱变化。</p>"
  },
  {
    "slug": "quaternion",
    "date": "2025-07-11",
    "group": "math",
    "cat": "数学",
    "title": "四元数笔记",
    "summary": "单位四元数旋转代数结构与恒定角速度 SLERP 插值公式推导。",
    "url": "post.html?slug=quaternion",
    "toc": [],
    "html": "<p class=\"prose-placeholder\">这篇笔记还在整理中，稍后补全正文。</p>"
  },
  {
    "slug": "rodrigues",
    "date": "2025-06-20",
    "group": "math",
    "cat": "数学 · 图形学",
    "title": "罗德里格斯公式",
    "summary": "绕任意轴三维旋转的正交分解推导，以及 Eigen 4×4 齐次矩阵实现。",
    "url": "post.html?slug=rodrigues",
    "toc": [
      {
        "id": "sec-1",
        "text": "起因",
        "level": 2
      },
      {
        "id": "sec-2",
        "text": "什么是罗德里格斯公式",
        "level": 2
      },
      {
        "id": "sec-3",
        "text": "推导",
        "level": 2
      }
    ],
    "html": "<p>本文主旨是便于理解公式的大致原理和使用过程，其中数学推导可能有诸多不严谨的地方，希望多多包涵以及批评指正</p>\n<h2 id=\"sec-1\">起因</h2>\n<figure class=\"diagram-box\"><img src=\"image/rod_image_0.png\" alt=\"alt text\" loading=\"lazy\"></figure> 看到题目的第一反应，是按照类似平移的思路，将向量axis绕y轴与x轴旋转变换至与z轴对齐，其角度取$arctan(y/\\sqrt{(x^2 * z^2)})$与$arctan(x/\\sqrt{(y^2 * z^2)})$，然后进行绕z轴的旋转变换再把之前进行的变换进行反变换就行了。然而稍微想想就能发现这样的错误，在绕y轴旋转之后，x与z都会发生变化，第二次旋转变换的角度完全是错误的，所以无法正确得到答案。因此，需要使用<strong>罗德里格斯公式(Rodrigues' rotation formula)</strong>来解决这个问题。\n<h2 id=\"sec-2\">什么是罗德里格斯公式</h2>\n<p>在三维旋转理论体系中，罗德里格旋转公式是在给定转轴和旋转角度后，旋转一个向量的有效算法。这个公式以欧林·罗德里格命名。罗德里格于1840年发表此公式。</p>\n<div class=\"math-card\">$$\\mathbf {v} _{\\mathrm {rot} }=\\mathbf {v} \\cos \\theta +(\\mathbf {k} \\times \\mathbf {v} )\\sin \\theta +\\mathbf {k} (\\mathbf {k} \\cdot \\mathbf {v} )(1-\\cos \\theta )$$</div>\n<p>上面的公式则是罗德里格斯公式的向量形式。在图形学中，通常还会采用罗德里格斯公式的变换矩阵形式：</p>\n<div class=\"math-card\">$$\\mathbf{R}(n,\\alpha) = cos(\\alpha)\\mathbf{I} + (1-cos(\\alpha))\\mathbf{n}\\mathbf{n}^T + sin(\\alpha)\n\\begin{bmatrix}\n0&amp;-n_z&amp;n_y\\\\\nn_z&amp;0&amp;-n_x\\\\\n-n_y&amp;n_x&amp;0\n\\end{bmatrix}$$</div>\n<p>下面将对公式进行推导。</p>\n<h2 id=\"sec-3\">推导</h2>\n<figure class=\"diagram-box\"><img src=\"image/rod_image_1.png\" alt=\"Rodrigues 旋转公式图解\" loading=\"lazy\"><figcaption>Rodrigues 旋转公式图解</figcaption></figure> <em>图：Rodrigues 旋转公式图解，作者 Maschen，来源 <a href=\"https://commons.wikimedia.org/wiki/File:Orthogonal_decomposition_unit_vector_rodrigues_rotation_formula.svg\" target=\"_blank\" rel=\"noopener\">Wikimedia Commons</a>，授权协议：CC0（公有领域）。</em> 设将要被旋转的向量为$\\mathbf{v}$, 所绕的轴单位向量为$\\mathbf{k}$, $\\mathbf{v}$在$\\mathbf{k}$方向上竖直分量记为$\\mathbf{v_{||}}$,在与$\\mathbf{k}$垂直的方向上的水平分量记为$\\mathbf{v_{⊥}}$, 旋转的角度为$\\theta$。 显然：\n<div class=\"math-card\">$$\\mathbf{v} = \\mathbf{v_{||}} + \\mathbf{v_{⊥}}$$</div>\n<p>当v旋转成$\\mathbf{\\hat{v}}$后，有</p>\n<div class=\"math-card\">$$\\mathbf{\\hat{v}} = \\mathbf{\\hat{v_{||}}} + \\mathbf{\\hat{v_{⊥}}}$$</div>\n<p>$\\mathbf{v_{||}}$与$\\mathbf{k}$平行，所以$\\mathbf{\\hat{v_{||}}}$在旋转后依然与$\\mathbf{k}$平行, 即$\\mathbf{\\hat{v}}$的竖直分量方向与$\\mathbf{k}$一致, 有</p>\n<div class=\"math-card\">$$\\mathbf{\\hat{v_{||}}} = \\mathbf{v_{||}} = (\\mathbf{v}·\\mathbf{k})\\mathbf{k}$$</div>\n<p>$\\mathbf{k}×\\mathbf{v} = \\mathbf{k}×(\\mathbf{v_⊥} + \\mathbf{v_{||}})$, 其中$\\mathbf{k} × \\mathbf{v_{||}} = 0$,因此$\\mathbf{k} × \\mathbf{v}= \\mathbf{k} × \\mathbf{v_{⊥}}$。 考虑水平方向的旋转，可知</p>\n<div class=\"math-card\">$$\\mathbf{v_{⊥}}cos\\theta + (\\mathbf{k}×\\mathbf{v})sin\\theta = \\mathbf{\\hat{v_{⊥}}}$$</div>\n<p>于是</p>\n<div class=\"math-card\">$$\\mathbf{\\hat{v}} = \\mathbf{v_{⊥}}cos\\theta + (\\mathbf{k}×\\mathbf{v})sin\\theta + (\\mathbf{v}·\\mathbf{k})\\mathbf{k}$$</div>\n<p>又因为</p>\n<div class=\"math-card\">$$\\mathbf{v_{⊥}} = \\mathbf{v} - \\mathbf{v_{||}} = \\mathbf{v} - (\\mathbf{v}·\\mathbf{k})\\mathbf{k}$$</div>\n<p>所以</p>\n<div class=\"math-card\">$$\\mathbf{\\hat{v}} = (\\mathbf{v} - (\\mathbf{v}·\\mathbf{k})\\mathbf{k})cos\\theta + (\\mathbf{k}×\\mathbf{v})sin\\theta + (\\mathbf{v}·\\mathbf{k})\\mathbf{k}$$</div>\n<p>整理后得到</p>\n<div class=\"math-card\">$$\\mathbf {v} = \\mathbf {v} \\cos \\theta +(\\mathbf {k} \\times \\mathbf {v} )\\sin \\theta +\\mathbf {k} (\\mathbf {k} \\cdot \\mathbf {v} )(1-\\cos \\theta )$$</div>\n<p>也就是罗德里格斯公式的向量形式。 对于变换矩阵形式，我们先把$\\mathbf {v}$提出来</p>\n<div class=\"math-card\">$$\\cos \\theta +(\\mathbf {k} ×\\mathbf{v})/\\mathbf{v}\\sin \\theta +\\mathbf {k} (\\mathbf {k} )(1-\\cos \\theta )$$</div>\n<p>对于向量叉乘,可以看作一个向量的反对称矩阵乘另一个向量，于是有</p>\n<div class=\"math-card\">$$\\mathbf {k} ×\\mathbf{v} = \\begin{bmatrix}\n    0&amp;-n_z&amp;n_y\\\\\n    n_z&amp;0&amp;-n_x\\\\\n    -n_y&amp;n_x&amp;0\n\\end{bmatrix}\\mathbf{v}$$</div>\n<p>令轴向量为$\\mathbf {n}$,则有</p>\n<div class=\"math-card\">$$\\mathbf{I}\\cos \\theta + \\begin{bmatrix}\n    0&amp;-n_z&amp;n_y\\\\\n    n_z&amp;0&amp;-n_x\\\\\n    -n_y&amp;n_x&amp;0\n\\end{bmatrix} \\sin \\theta +\\mathbf {n} \\mathbf {n^T} (1-\\cos \\theta )$$</div>\n<p>正是罗德里罗斯公式德变换矩阵形式。 体现在代码中</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CPP</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>//使用Eigen线性代数库\nEigen::Matrix4f get_rotation(Vector3f axis, float angle){\n    //Rodrigues&#x27;s Rotation Formula\n    Eigen::Matrix4f r1, r2, r3;\n    //Normalize vector\n    float lenth = sqrt(axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2]);\n    if(lenth == 0)return Eigen::Matrix4f::Identity();\n    axis[0] = axis[0] / lenth;\n    axis[1] = axis[1] / lenth;\n    axis[2] = axis[2] / lenth;\n    //Horizontal component\n    r1 &lt;&lt; cos(angle), 0, 0, 0,\n        0, cos(angle), 0, 0,\n        0, 0, cos(angle), 0,\n        0, 0, 0, 1;\n    float t = 1 - cos(angle);\n    //vertical component\n    r2 &lt;&lt; t * axis[0] * axis[0], t * axis[0] * axis[1], t * axis[0] * axis[2], 0,\n        t * axis[1] * axis[0], t * axis[1] * axis[1], t * axis[1] * axis[2], 0,\n        t * axis[2] * axis[0], t * axis[2] * axis[1], t * axis[2] * axis[2], 0,\n        0, 0, 0, 0;\n    t = sin(angle);\n    r3 &lt;&lt; 0, t * -axis[2], t * axis[1], 0,\n        t * axis[2], 0, t * -axis[0], 0, \n        t * -axis[1], t * axis[0], 0, 0,\n        0, 0, 0, 0;    \n    return r1 + r2 + r3;\n}</code></pre></div>"
  },
  {
    "slug": "lc-1278",
    "date": "2025-03-04",
    "group": "cpp",
    "cat": "算法",
    "title": "每日一题：分割回文串 III",
    "summary": "LeetCode 1278 区间修改代价预处理与动态规划状态转移整理。",
    "url": "post.html?slug=lc-1278",
    "toc": [],
    "html": "<p>总感觉在哪里做过, 但就是做不出来。鏖战了2小时才写出来。</p>\n<p>1278\\. 分割回文串 III ----------------</p>\n<p>给你一个由小写字母组成的字符串 <code>s</code>，和一个整数 <code>k</code>。</p>\n<p>请你按下面的要求分割字符串：</p>\n<ul class=\"prose-list\"><li>首先，你可以将 <code>s</code> 中的部分字符修改为其他的小写英文字母。</li><li>接着，你需要把 <code>s</code> 分割成 <code>k</code> 个非空且不相交的子串，并且每个子串都是回文串。</li></ul>\n<p>请返回以这种方式分割字符串所需修改的最少字符数。</p>\n<p><strong>示例 1：</strong></p>\n<p><strong>输入：</strong> s = \"abc\", k = 2 <strong>输出：</strong> 1 <strong>解释：</strong> 你可以把字符串分割成 \"ab\" 和 \"c\"，并修改 \"ab\" 中的 1 个字符，将它变成回文串。</p>\n<p><strong>示例 2：</strong></p>\n<p><strong>输入：</strong> s = \"aabbc\", k = 3 <strong>输出：</strong> 0 <strong>解释：</strong> 你可以把字符串分割成 \"aa\"、\"bb\" 和 \"c\"，它们都是回文串。</p>\n<p><strong>示例 3：</strong></p>\n<p><strong>输入：</strong> s = \"leetcode\", k = 8 <strong>输出：</strong> 0</p>\n<p><strong>提示：</strong></p>\n<ul class=\"prose-list\"><li><code>1 &lt;= k &lt;= s.length &lt;= 100</code></li><li><code>s</code> 中只含有小写英文字母。</li></ul>\n<p><a href=\"https://leetcode.cn/problems/palindrome-partitioning-iii/solutions/\" target=\"_blank\" rel=\"noopener\"><a href=\"https://leetcode.cn/problems/palindrome-partitioning-iii/solutions/\" target=\"_blank\" rel=\"noopener\">https://leetcode.cn/problems/palindrome-partitioning-iii/solutions/</a></a></p>\n<p>回文数的动态规划应该算是比较经典的情况了。想出状态转移方程也应该不会太难。</p>\n<p>很显然, 有字符串长度和分割字串数目这两个参数。然后再寻找两个参数和状态之间的关系。</p>\n<p>可以发现, <strong>如果将长度为i字符串分割j块, 其实也就相当于前i-l个字符组成的字符串分割成j-1块, 再加上后l个字符组成的字符串组合</strong>。已经分割好的字符串需要改变的字母数量是很好得出的(虽然我在这里因为少加了个前边界卡了1个小时)。 <strong>于是, 只要把前i-l个字符组成的字符串分割j-1块后需要修改的字母数加上后l个字符组成的字符串组合需要修改的字母数加上, 就是总共需要修改的字母数。</strong></p>\n<p>再选取所有分割方式中需要修改字母数最少的情况,于是得到状态转移方程:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>dp[i][j] = min(dp[i][j], dp[i - l][j - 1] + f(i-l,i));</code></pre></div>\n<p>为方便传递参数, 后面的程序中写成了</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>dp[i][j] = min(dp[m][j - 1] + f(s, m, i - 1), dp[i][j]);</code></pre></div>\n<p>其中, f(i-l,i)是字符串i - l到i需要修改的字符数量。这个只需要统计前半的字符串与后半的字符串倒序有几个字符不同就好了。</p>\n<p>最后就是边界条件。当j = 1时, 显然dp[i][1]就等于f(0,i), i - l >= j - 1。 题解:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>class Solution {\npublic:\n    int f(string s, int a, int b){\n        int i, n = 0;\n        for(i = a; i &lt;= (a + b)/2; i++){\n            if(s[i] != s[b - i + a])n++;\n        }\n        return n;\n    }\n\n    int palindromePartition(string s, int k) {\n        int n = s.size(), i, j, m;\n        vector&lt;vector&lt;int&gt;&gt; dp(n + 1, vector&lt;int&gt;(k + 1, INT_MAX));\n        dp[0][0] = 0;\n        for(i = 1; i &lt;= n; i++){\n            for(j = 1; j &lt;= min(i, k); j++){\n                if(j == 1){\n                    dp[i][j] = f(s, 0, i - 1);\n                }\n                else\n                    for(m = j - 1; m &lt; i; m++){\n                        dp[i][j] = min(dp[m][j - 1] + f(s, m, i - 1), dp[i][j]);\n                    }\n            }\n        }\n        return dp[n][k];\n    }\n};</code></pre></div>"
  },
  {
    "slug": "cpp-ch4",
    "date": "2025-02-09",
    "group": "cpp",
    "cat": "C++",
    "title": "C++ Primer 第四章笔记",
    "summary": "左值与右值语义、求值顺序、运算符优先级与显式类型转换。",
    "url": "post.html?slug=cpp-ch4",
    "toc": [
      {
        "id": "sec-1",
        "text": "表达式",
        "level": 2
      },
      {
        "id": "sec-2",
        "text": "左值和右值",
        "level": 2
      },
      {
        "id": "sec-3",
        "text": "左值引用",
        "level": 3
      },
      {
        "id": "sec-4",
        "text": "右值引用",
        "level": 3
      },
      {
        "id": "sec-5",
        "text": "decltype与引用",
        "level": 3
      },
      {
        "id": "sec-6",
        "text": "求值顺序",
        "level": 2
      },
      {
        "id": "sec-7",
        "text": "算术运算符",
        "level": 2
      },
      {
        "id": "sec-8",
        "text": "逻辑和关系运算符",
        "level": 2
      },
      {
        "id": "sec-9",
        "text": "赋值运算符",
        "level": 2
      },
      {
        "id": "sec-10",
        "text": "递增和递减运算符",
        "level": 2
      },
      {
        "id": "sec-11",
        "text": "成员访问运算符",
        "level": 2
      },
      {
        "id": "sec-12",
        "text": "条件运算符",
        "level": 2
      },
      {
        "id": "sec-13",
        "text": "位运算符",
        "level": 2
      },
      {
        "id": "sec-14",
        "text": "sizeof运算符",
        "level": 2
      },
      {
        "id": "sec-15",
        "text": "逗号运算符",
        "level": 2
      },
      {
        "id": "sec-16",
        "text": "类型转换",
        "level": 2
      },
      {
        "id": "sec-17",
        "text": "算术转换",
        "level": 3
      },
      {
        "id": "sec-18",
        "text": "其他隐式转换",
        "level": 3
      },
      {
        "id": "sec-19",
        "text": "显式转换",
        "level": 3
      },
      {
        "id": "sec-20",
        "text": "语句",
        "level": 2
      },
      {
        "id": "sec-21",
        "text": "goto语句",
        "level": 2
      },
      {
        "id": "sec-22",
        "text": "throw表达式",
        "level": 2
      },
      {
        "id": "sec-23",
        "text": "try语句块",
        "level": 2
      },
      {
        "id": "sec-24",
        "text": "标准异常",
        "level": 2
      },
      {
        "id": "sec-25",
        "text": "函数",
        "level": 2
      },
      {
        "id": "sec-26",
        "text": "形参和实参",
        "level": 2
      },
      {
        "id": "sec-27",
        "text": "局部对象",
        "level": 2
      },
      {
        "id": "sec-28",
        "text": "函数声明",
        "level": 2
      },
      {
        "id": "sec-29",
        "text": "分离式编译",
        "level": 2
      }
    ],
    "html": "<p>用于个人学习笔记使用,可能会存在许多错误与模糊的地方。</p>\n<h2 id=\"sec-1\">表达式</h2>\n<h2 id=\"sec-2\">左值和右值</h2>\n<p>C++的表达式分为左值和右值, 左值可以位于赋值语句左侧, 右值不能。在需要右值的地方可以用左值来代替, 但是不能把右值当成左值来使用。在等号右边的值也可以是左值。可以简单理解为左值是可以被访问到地址的值。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>//部分左值\nint a = 3, b = 4;\nint*p = &amp;a;\nconst int b = 2;\n//部分右值\n10;\na + b;\nfmin(a, b);传参返回的值。</code></pre></div>\n<p>右值一般都是临时的值。</p>\n<h3 id=\"sec-3\">左值引用</h3>\n<p>左值引用即是对左值的引用, 即给左值取别名。这样的好处在于不用为形参再分配内存空间, 在深度套用函数和大量参数的情况下可以提高函数的时间和空间效率。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>void aa(int&amp; rb)//此时用右值会报错\nvoid aaa(const int&amp; rb)//在添加const以后可以兼容右值, 同时添加const既可以保证实参不会被修改\nint&amp; ra = a;\nint*&amp; rp = p;\nint&amp; r = *p;\naa(ra);</code></pre></div>\n<h3 id=\"sec-4\">右值引用</h3>\n<p>右值引用即使对右值的引用, 即给右值取别名。某种意义上可以临时的右值的使用周期。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>void aaa(int&amp;&amp; a)//如果同时与上面的aaa一起写将会实现函数重载, 编译器会在实参是左值时采用上面的函数, 右值时采用下面的函数。\nint&amp;&amp; rr1 = 100;\nint&amp;&amp; rr2 = a + b;</code></pre></div>\n<h3 id=\"sec-5\">decltype与引用</h3>\n<p>使用decltype时, 表达式求值结果为左值, decltype得到一个引用类型。p为int*类型, 解运算符生成左值, decltype会生成int&。 而取地址运算符生成右值, decltype(&p)结果是int**, 是一个指向整型指针的指针。</p>\n<h2 id=\"sec-6\">求值顺序</h2>\n<p>对于</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int i = f1() * f2();\ncout &lt;&lt; i &lt;&lt; &quot; &quot; &lt;&lt; ++i &lt;&lt; endl;</code></pre></div>\n<p>f1()与f2()一定会在*之前运算, 但无法知道f1()与f2()的调用顺序。如果f1()和f2()会影响同一对象, 那它作为一条错误的表达式, 将产生未定义的行为。 <<运算符没有规定何时以及如何对运算对象求值, 因此第二条输出表达式时未定义的。编译器可能会先求++i的值再求i的值, 也可能反过来。 逻辑与(&&), 逻辑或(||), 条件或(:?), 逗号(,)这些是明确规定了运算对象求值顺序的运算符, 只有在运算了左边的运算对象之后才会求右侧运算对象的值。 运算对象的求值顺序与优先级和结合律无关。</p>\n<h2 id=\"sec-7\">算术运算符</h2>\n<h2 id=\"sec-8\">逻辑和关系运算符</h2>\n<h2 id=\"sec-9\">赋值运算符</h2>\n<h2 id=\"sec-10\">递增和递减运算符</h2>\n<p>大多数运算符没有规定运算对象的求值顺序。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>while(beg != s.end() &amp;&amp; !isspace(*beg)){\n    *beg = toupper(*beg++);\n}</code></pre></div>\n<p>这段将会产生未定义行为。问题在于, 赋值运算符左右两次用到了beg, 且右边的运算对象改变了beg的值, 该赋值语句未定义。编译器可能先求左边的值, 也可能先求右边的beg + 1, 也可能采取别的方式。</p>\n<h2 id=\"sec-11\">成员访问运算符</h2>\n<p>成员访问运算符分为点运算符和箭头运算符。其中点运算符通过实例直接访问成员, 箭头运算符则要先对指针解引用, 再访问成员.</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>ptr-&gt;mem;\n(*ptr).mem;</code></pre></div>\n<p>两者等价。 解引用运算符的优先级低于点运算符, 因此执行解引用运算的子表达式两端必须要加上括号, 如果没加上括号代码含义将会不相同。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>*p.size();//错误, p是一个指针, 没有名为size的成员。</code></pre></div>\n<h2 id=\"sec-12\">条件运算符</h2>\n<h2 id=\"sec-13\">位运算符</h2>\n<figure class=\"diagram-box\"><img src=\"image/bitys1.png\" title=\"位运算符\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure> 位运算符的重载版本常用于IO操作, 重载运算符的优先级和结合律和内置版本一样。移位运算符满足左结合律, 因此表达式\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>cout &lt;&lt; &quot;hello&quot; &lt;&lt; &quot;world&quot; &lt;&lt; endl;\n//等同于\n((cout &lt;&lt; &quot;hello&quot;) &lt;&lt; &quot;world&quot;) &lt;&lt; endl;</code></pre></div>\n<p>移位运算符的优先级不高不低, 所以有时候要加上括号来保证结果符合预期。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>cout &lt;&lt; (10 &lt; 42);//正确\ncout &lt;&lt; 10 &lt; 42;</code></pre></div>\n<p>由于<<优先级大于<, 因此该语句会变成把10写到cout, 将结果与42比较。</p>\n<h2 id=\"sec-14\">sizeof运算符</h2>\n<p>sizeof运算符会返回一条表达式或者一个类型名所占的字节数。sizeof运算符满足右结合律, 所得值为size_t类型。运算对象有两种形式。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>sizeof (type);//返回类型所占字节数\nsizeof expr;//返回表达式结果类型的大小。sizeof并不实际计算其运算对象的值。</code></pre></div>\n<p>在C++11允许使用sizeof可以不用通过具体的对象而是通过作用域运算符来获取类成员的大小。 ·对char或者类型为char的表达式执行sizeof运算结果为1。 ·对引用类型执行sizeof运算结果为被引用对象所占空间的大小。 ·对指针执行sizeof运算得到指针本身所占空间的大小。 ·对解引用指针执行sizeof运算得到指针指向的对象所占空间的大小, 指·针不需要有效。 ·对数组执行sizeof运算得到整个数组所占空间的大小, 等价于对数组中的所有元素各执行一次sizeof运算并将所得结果求和。(不会转换成指针处理) ·对string对象或vector对象执行sizeof运算只会返回该类型固定部分的大小, 不会计算对象中元素占用了多少空间。 可以通过sizeof来得到数组中的元素个数。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>auto sz = sizeof(ia)/sizeof(*ia);\nint arr2[sz]; //sizeof 返回常量表达式, 可以用于声明数组维度。</code></pre></div>\n<h2 id=\"sec-15\">逗号运算符</h2>\n<h2 id=\"sec-16\">类型转换</h2>\n<p>在C++中, 如果两种类型可以相互转换, 那么它们就是关联的。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ival = 3.14 + 3;//编译器可能会警告丢失精度</code></pre></div>\n<p>C++不会将两个不同类型的值相加, 会根据类型转换规则统一后再求值。这个过程是自动的, 因此被称为隐式转换。 隐式转换被设计得会尽量避免丢失精度, 再上述运算中, 3会被转换成double类型再执行浮点数加法, 得到double类型。然后再完成初始化任务, 此时加法运算的double类型将会转换成int类型, 再用这个值来初始化ival。</p>\n<h3 id=\"sec-17\">算术转换</h3>\n<h3 id=\"sec-18\">其他隐式转换</h3>\n<p>数组转换成指针: 在大多数用到数组的表达式, 数组会自动转换成数组首元素的指针。当数组被用作decltype关键字的参数, 或者作为取地址符sizeof等运算符的运算对象时, 上述转换不会发生。 指针的转换: 0或nullptr能转换成任意指针类型。指向任意非常量的指针能转换成void<em>; 指向任意对象的指针能转换成const void</em>。 转换成布尔类型: 可以从算术类型或指针类型转换成布尔类型。若值为0, 结果为false, 否则为true。 转换成常量: 允许将指向非常量类型的指针转换成指向响应常量类型的指针。相反则不存在。 类类型定义的转换</p>\n<h3 id=\"sec-19\">显式转换</h3>\n<p>命名的强制转换类型:一个命名的强制转换类型有以下形式: <em>cast-name<type>(expression);</em> type是转换的目标类型, expression是要转换的值。cast-name指定了执行的是哪种转换。 static_cast只要不包含底层const都能用。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>double slope = static_cast&lt;double&gt;(j)/i;\nvoid* p = &amp;d;\ndouble *dp = static_cast&lt;double*&gt;(p);//找回void*的指针</code></pre></div>\n<p>const_cast只能改变运算对象的底层const, 且只有const_cast可以改变。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>const char *pc;\nchar *p = const_cast&lt;char*&gt;(pc);</code></pre></div>\n<p>reinterpret_cast通常为运算对象的位模式提供较低层次上的重新解释。 旧式的强制类型转换: <em>type(expr);</em> <em>(type) expr;</em> 如果换成static_cast合法,则与static_cast用法一致。 否则与reinterpret_cast一致。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>char *pc = (char*) ip;//ip为指向整数的指针。与reinterpret_cast一致。</code></pre></div>\n<h2 id=\"sec-20\">语句</h2>\n<h2 id=\"sec-21\">goto语句</h2>\n<p>goto语句可以无条件跳转到同一函数的另一条语句。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>goto lable;\nend: return;//lable语句</code></pre></div>\n<h2 id=\"sec-22\">throw表达式</h2>\n<p>异常检测部分使用throw表达式来表达它遇到了无法处理的问题, throw引发了异常。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>cerr &lt;&lt; &quot;Data must refer to same ISBN&quot; &lt;&lt; endl;\nreturn -1;//输出错误信息表示失败\nthrow runtime_error(&quot;Data must refer tp &quot;);//会直接扔出一个异常</code></pre></div>\n<p>类型runtime_error是一种标准库异常类型。</p>\n<h2 id=\"sec-23\">try语句块</h2>\n<p>try语句块的一开始是关键字try, 随后紧跟着一个块, 这个块一般是用花括号括起来的语句序列。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>try{\n    program-statements\n}catch(exception-declaration){\n    handler-statements\n}catch(exception-declaration){\n    handler-statements\n}</code></pre></div>\n<p>跟在try块后面的是一个或者多个catch字句。catch字句包括关键字catch、括号内的异常声明以及一个块。当选中catch字句处理异常后, 执行与之对应的块。 例如</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>while(cin &gt;&gt; item1 &gt;&gt; item2){\n    try{\n        //尝试添加两个sales_item对象, 添加失败会抛出runtime_error异常\n    }catch(runtime_error){\n        //提示用户错误\n    }\n}</code></pre></div>\n<h2 id=\"sec-24\">标准异常</h2>\n<p>C++标准库定义了一组类, 用于报告标准库函数中遇到的问题。这些异常类也可以用在用户编写的程序中使用, 它们分别定义在4个头文件中。 exception头文件定义了最通用的异常类exception。它只报告异常的发生, 不提供额外信息。 stdexcept提供了以下的常用异常类。 <figure class=\"diagram-box\"><img src=\"image/stderror1.png\" title=\"stdexcept提供的常用类\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure> new头文件定义了bad_alloc异常类型。 type_info头文件定义了bad_cast异常类型。</p>\n<h2 id=\"sec-25\">函数</h2>\n<p>典型的函数定义包含以下部分: 返回类型、函数名、由0个或多个形参组成的列表以及函数体。形参由逗号隔开, 形参的列表位于圆括号内。</p>\n<h2 id=\"sec-26\">形参和实参</h2>\n<p>实参是形参的初始值, 实参和形参的初始化顺序是对应的, 但没有规定实参的求值顺序, 编译器可以以任意可行的顺序对实参求值。 实参与形参的类型也应当是匹配的。函数的调用规定实参数与形参数量一致, 所以形参一定会被初始化。</p>\n<p>函数的形参列表可以为空, 但是不可以省略。为了与C语言兼容, 也可以用关键字void表示函数没有形参。形参列表的形参用逗号隔开。 void类型的函数不返回任何值。</p>\n<h2 id=\"sec-27\">局部对象</h2>\n<p>在C++中, 名字有作用域, 对象有生命周期。形参和函数体内部定义的变量统称为局部变量, 它们仅在函数的作用域内可见。 普通局部变量对应的对象, 当函数的控制路径经过变量定义语句时创建该对象, 到达定义所在块的末尾时销毁它。这种仅存在于块执行期间的对象为自动对象。 当块的实行结束后, 块中创建的自动对象就变成未定义的了。形参就是一种自动对象, 函数开始时为形参申请存储空间, 函数一旦终止, 形参就销毁了。 可以将局部变量定义成static类型获得局部静态对象。局部静态对象在程序执行路径第一次经过对象定义时初始化, 直到程序终止时才销毁, 在此期间对象所在的函数结束执行也不会有任何影响。</p>\n<p>练习6.7</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int num(){\n    static int n = 0;\n    return n++;\n}</code></pre></div>\n<h2 id=\"sec-28\">函数声明</h2>\n<p>函数的名字在使用前需要声明, 函数只能定义一次, 但是可以声明多次。如果一个函数永远不会被用到, 那么它也可以只有声明没有定义。函数的声明和函数的定义非常类似, 区别在函数声明不需要函数体, 用一个分号替代就可以。 最好在头文件中进行函数声明, 在源文件中定义。</p>\n<h2 id=\"sec-29\">分离式编译</h2>\n<p>分离式编译允许C++把程序分割到几个文件中, 每个文件独立编译。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>//add.h,add.cpp,main.cpp\ng++ -c add.cpp -o add.o//编译add.cpp,-c只编译,不连接。-o指定输出文件main.cpp。windows下为.obj\ng++ -c main.cpp -o main.o//编译main.cpp\ng++ add.o main.o -o main//连接add和main -o指定最终输出可执行文件main</code></pre></div>"
  },
  {
    "slug": "cpp-ch3",
    "date": "2025-01-20",
    "group": "cpp",
    "cat": "C++",
    "title": "C++ Primer 第三章笔记",
    "summary": "string 与 vector 迭代器失效边界，以及多维数组指针运算。",
    "url": "post.html?slug=cpp-ch3",
    "toc": [
      {
        "id": "sec-1",
        "text": "命名空间的using声明",
        "level": 2
      },
      {
        "id": "sec-2",
        "text": "标准库类型string",
        "level": 2
      },
      {
        "id": "sec-3",
        "text": "string对象的操作",
        "level": 2
      },
      {
        "id": "sec-4",
        "text": "基于范围的for语句",
        "level": 2
      },
      {
        "id": "sec-5",
        "text": "标准库类型vector",
        "level": 2
      },
      {
        "id": "sec-6",
        "text": "迭代器",
        "level": 2
      },
      {
        "id": "sec-7",
        "text": "数组",
        "level": 2
      },
      {
        "id": "sec-8",
        "text": "数组的声明",
        "level": 2
      },
      {
        "id": "sec-9",
        "text": "访问数组元素",
        "level": 2
      },
      {
        "id": "sec-10",
        "text": "指针与数组",
        "level": 2
      },
      {
        "id": "sec-11",
        "text": "指针也是迭代器",
        "level": 3
      },
      {
        "id": "sec-12",
        "text": "begin与end函数",
        "level": 3
      },
      {
        "id": "sec-13",
        "text": "指针的运算",
        "level": 3
      },
      {
        "id": "sec-14",
        "text": "指针与下标",
        "level": 3
      },
      {
        "id": "sec-15",
        "text": "指针与数组练习",
        "level": 3
      },
      {
        "id": "sec-16",
        "text": "C风格字符串",
        "level": 2
      },
      {
        "id": "sec-17",
        "text": "C标准库String函数(定义于Cstring头文件中)",
        "level": 3
      },
      {
        "id": "sec-18",
        "text": "与旧代码的接口",
        "level": 2
      },
      {
        "id": "sec-19",
        "text": "string对象与C风格字符串",
        "level": 3
      },
      {
        "id": "sec-20",
        "text": "使用数组初始化vector对象",
        "level": 3
      },
      {
        "id": "sec-21",
        "text": "多维数组",
        "level": 2
      },
      {
        "id": "sec-22",
        "text": "使用范围for语句处理多维数组",
        "level": 3
      },
      {
        "id": "sec-23",
        "text": "指针和多维数组",
        "level": 3
      },
      {
        "id": "sec-24",
        "text": "类型别名简化多维数组的指针",
        "level": 3
      }
    ],
    "html": "<p>用于个人学习笔记使用,可能会存在许多错误与模糊的地方。</p>\n<h2 id=\"sec-1\">命名空间的using声明</h2>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>using namespace::name;</code></pre></div>\n<p>使用using声明之后就可以直接访问命名空间中的名字。例如:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#include&lt;iostream&gt;\nusing std::cin;//编译器应当从左侧名字所示的作用域中寻找右边的名字\nusing std::endl;\nint main(){\n    int i;\n    cin &gt;&gt; i;\n    std::cout &lt;&lt; i &lt;&lt; endl;//std还没有声明，需要使用完整的访问\n    return 0;\n}</code></pre></div>\n<p>每个名字都需要单独的声名。头文件不应当包含using声明。</p>\n<h2 id=\"sec-2\">标准库类型string</h2>\n<p>string作为标准库的一部分,定义在命名空间std中。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#include &lt;string&gt;\nusing std::string;\nstring s1, s2(s1), s3 = s1, s4(&quot;value&quot;), s5 = &quot;value&quot;, s6(n, &#x27;c&#x27;);</code></pre></div>\n<p>使用等号是拷贝初始化，不使用等号是直接初始化。</p>\n<h2 id=\"sec-3\">string对象的操作</h2>\n<figure class=\"diagram-box\"><img src=\"image/string1.png\" title=\"string对象的操作\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure>\n<p>string的size函数返回的是一个string::size_type类型的值。其是一个无符号类型的值且足够存放下任何string对象的大小。因为string::size_type返回的是一个无符号类型的值,所以用其与有符号类型的值比较的时候要注意转换,比如s.size() < n,当n为小于0的int类型时,结果会为true,因为n会转换成一个较大的无符号类型数。</p>\n<p>string在比较中遵循:1.长度不同，若较短的string对象每个字符与更长的对象上对应位置上的字符位置相同则较短对象小于较长对象。2.如果对象在对应位置上的字符不一致,则string对象比较的结果为第一个不同字符比较的结果。3.大小写敏感。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>string a;\nunsigned b = sizeof(a);//b(string对象的大小)恒定为32, 在不同编译器中也可能是40</code></pre></div>\n<figure class=\"diagram-box\"><img src=\"image/cctype1.png\" title=\"cctype头文件中的函数\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure>\n<h2 id=\"sec-4\">基于范围的for语句</h2>\n<p>C++11新标准提供范围for语句:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>for(declaration:expression)\n//expression:对象,表示一个序列 \n//declaration:负责定义一个变量用于访问序列中的基础元素,\n//会初始化为expression部分的下一个元素值。\n    statement</code></pre></div>\n<p>例如</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>string s(&quot;some string&quot;);\nfor(auto i : s)\n    cout &lt;&lt; i &lt;&lt; std::endl;</code></pre></div>\n<p>使用范围for语句改变字符串中的字符</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>string s(&quot;some string&quot;);\nfor(auto &amp;i : s)//i为引用\n    i = toupper(i);//i为引用,相当于是元素的别名,因此相当于修改了原本的元素。</code></pre></div>\n<p>下标索引符[]</p>\n<h2 id=\"sec-5\">标准库类型vector</h2>\n<p>标准库类型vector表示对象的集合,其中所有对象的类型都相同。集合中的每个对象都有一个与之对应的索引,索引用于访问对象。vector也被称为容器。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#include&lt;vector&gt;\nusing std::vector;\nvector&lt;int&gt; ivec = 1;           //vector保存int类型对象\nvector&lt;Sales_item&gt; Sales_vec;   //vector保存Sales_item类型对象\nvector&lt;vector&lt;string&gt;&gt; file;    //vector保存vector对象\nvector&lt;int&gt; ivec1(ivec);        //初始化为ivec所有元素的副本\nvector&lt;int&gt; ivec0(10, 1);       //初始化10个为1的对象(默认为0)\nvector&lt;string&gt; svec{&quot;a&quot;, &quot;an&quot;, &quot;the&quot;};//列表初始化为3个元素\nvector&lt;int&gt; ivec2(10, ivec);    //创建指定数量的元素\n//向vector对象中添加元素,直到运行时知道元素的数量\n//不能直接用下标索引符[]添加元素,只能对确知已执行的元素执行下标操作\nint i = 0;\nivec.push_back(i);//</code></pre></div>\n<p>vector其它操作 <figure class=\"diagram-box\"><img src=\"image/vector1.png\" title=\"vector的其它操作\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure> 其方法与访问string对象中字符的方法差不多。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>//练习3.17\nint main(){\n    vector&lt;string&gt; s;\n    string is;\n    while(cin &gt;&gt; is){\n        for(auto &amp;i : is)\n            i = toupper(i);\n        s.push_back(is);\n    }\n    for(auto i : s)\n        cout &lt;&lt; i &lt;&lt; std::endl;\n    return 0;\n}</code></pre></div>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>//练习3.20\nint main(){\n    vector&lt;int&gt; vint;\n    int i, n;\n    while(cin &gt;&gt; i)vint.push_back(i);\n    n = vint.size();\n    //没有相邻的元素存在\n    if(n &lt;= 1){\n        std::cerr &lt;&lt; &quot;Error data!&quot;;\n        return -1;\n    }\n    //上半问\n    cout &lt;&lt; &quot;t1:&quot; &lt;&lt; endl;\n    for(i = 0; i &lt; n - 1; ++i)\n        cout &lt;&lt; vint[i] + vint[i + 1] &lt;&lt; endl;\n    //下半问\n    cout &lt;&lt; &quot;t2:&quot; &lt;&lt; endl;\n    for(i = 0; i &lt; n; ++i)\n        cout &lt;&lt; vint[i] + vint[n - 1 -i] &lt;&lt; endl;\n    return 0;\n}</code></pre></div>\n<h2 id=\"sec-6\">迭代器</h2>\n<p>string与vector都支持迭代器。 begin与end成员</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>auto b = v.begin(); //返回指向第一个元素的迭代器\nauto e = v.end();   //返回尾元素的下一个位置的迭代器\n//容器为空时,begin与end返回同一个迭代器   </code></pre></div>\n<p>当对象时常量时,begin和end返回const_iterator,否则返回iterator。如果只需要读操作,可以用cbegin和cend两个函数来强行返回const_iterator。 <figure class=\"diagram-box\"><img src=\"image/ddq1.png\" title=\"迭代器的运算符\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure></p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>//迭代器实现二分\nint main(){\n    vector&lt;int&gt; vint;\n    int a;\n    int sought;\n    cin &gt;&gt; sought;\n    while(cin &gt;&gt; a)vint.push_back(a);\n    auto beg = vint.begin(), end = vint.end();\n    auto b = beg;\n    auto mid = vint.begin() + (end - beg)/2;\n    while(mid &lt; end &amp;&amp; *mid != sought){\n        if(sought &lt; *mid)           //判断是否在前半部分\n            end = mid;              \n        else                        //在后半部分\n            beg = mid + 1;\n        mid = beg + (end - beg)/2;\n    }\n    cout &lt;&lt; mid - b;\n    return 0;\n}</code></pre></div>\n<h2 id=\"sec-7\">数组</h2>\n<h2 id=\"sec-8\">数组的声明</h2>\n<p>a[d],其中a是数组的名字,d是数组的维度。数组的维度应当大于0,且在编译的时候应该是已知的。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int a[10];  //10个整数的数组\nint *pa[10];//10个整型指针的数组\nchar b0[] = {&#x27;c&#x27;, &#x27;+&#x27;, &#x27;+&#x27;};\nchar b1[] = {&#x27;c&#x27;, &#x27;+&#x27;, &#x27;+&#x27;, &#x27;\\0&#x27;};\nchar b2[] = &#x27;c++&#x27;;//字符串最后会有一个空字符\nchar b3[2] = &#x27;c++&#x27;;//错误,没有放最后一个空字符的空间\n\nint *ptrs[10];//含有10个整形指针的数组\nint (*parray)[10] = &amp;arr;//指向一个含有10个整数的数组\nint (&amp;arrref)[10] = arr;//引用一个含有10个整数的数组\nint *(&amp;arry)[10] = ptrs;//arry引用,该数组有10个指针\n//数组声明的含义从数组的名字由内向外的顺序阅读</code></pre></div>\n<h2 id=\"sec-9\">访问数组元素</h2>\n<p>数组也可以使用范围for语句或下标运算符来访问。在使用数组下标的时候,通常将其定义为size_t类型。 在使用数组时应当要检查下标是否在合理范围之内。</p>\n<h2 id=\"sec-10\">指针与数组</h2>\n<p>使用数组时,编译器一般会把它转换成指针。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>string nums[] = {&quot;one&quot;, &quot;two&quot;, &quot;three&quot;};\nstring *p = &amp;nums[0];\nstring *p2 = nums;//数组名编译器会将其替换为首元素的指针,等价于p2 = &amp;nums[0]</code></pre></div>\n<p>一些情况下数组的操作实际上是指针的操作。 比如</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ia[] = {0,1,2,3,4};\nauto ia2(ia);</code></pre></div>\n<p>初始化会类似于</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>auto ia2(&amp;ia[0]);\n++ia2; //指向ia[1];\nint *e = &amp;ia[10];//获取尾后指针</code></pre></div>\n<h3 id=\"sec-11\">指针也是迭代器</h3>\n<p>auto推断的类型为指针而非数组。此时指针也可以作为迭代器使用。也可以利用尾元素后不存在的那个元素获取尾后指针。尾后指针和迭代器一样不指向具体的元素,不能对尾后指针进行解引用或者递增的操作。</p>\n<h3 id=\"sec-12\">begin与end函数</h3>\n<p>数组中有begin和end函数,可以更简单安全地获取数组的首尾指针。</p>\n<h3 id=\"sec-13\">指针的运算</h3>\n<p>给指针加上一个整数,得到的新指针依然指向同一数组的其他元素或者同一数组尾元素的下一位置(尾指针)。和迭代器相同,两个指针相减的结果是其距离,结果是一种名为ptrdiff_t的标准库类型(带符号)。 如果两个指针指向同一个数组的元素或尾元素的下一位置,就能运用关系运算符比较。两个指针指向的对象不相关则不能比较。</p>\n<h3 id=\"sec-14\">指针与下标</h3>\n<p>标准库类型string与vector也能执行下标运算,不过string与vector要求下标是无符号类型,内置的下标运算无此要求。结果地址必须指向原来指针所指(或尾指针)的同一数组的元素。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int *beg = begin(ia);\nint *end = end(ia);\nwhile(beg != end &amp;&amp; beg &gt;= 0)beg++;//寻找第一个负数\nint *ip = ia2;//ip指向ia[1]\nip += 2;//ip指向ia[3];\nint len = end(ia) - begin(ia);//为数组中的元素个数。\nwhile(ia2 &lt; ip){\n    ia2++;\n    cout &lt;&lt; *ia2;//数组指针解引用\n}//遍历ia2到ip\nint a = *(ip - 3);//a为ip[0]\nint k = ip[-2];//ip[-2]为ia[1]</code></pre></div>\n<h3 id=\"sec-15\">指针与数组练习</h3>\n<p>3.36</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int main(){\n    int n1[] = {1, 2, 3};\n    int n2[] = {1, 2, 3};\n    int *p1 = n1, *p2 = n2;\n    auto end1 = std::end(n1);\n    auto end2 = std::end(n2);\n    //判断元素数目是否相同\n    if((end1 - p1) != (end2 - p2)){\n        cout &lt;&lt; &quot;These two arrays are different.&quot; &lt;&lt; std::endl;\n    }\n    //若元素数目相同再判断具体元素\n    else{\n        while(p1 &lt; end1 &amp;&amp; p2 &lt; end2 &amp;&amp; *p1 == *p2){\n            ++p1;\n            ++p2;\n        }\n        if(p1 != end1)cout &lt;&lt; &quot;These two arrays are different.&quot; &lt;&lt; std::endl;\n        else cout &lt;&lt; &quot;These two arrays are the same.&quot; &lt;&lt; std::endl;\n    }\n    //vector迭代器类似\n    vector&lt;int&gt; vint1 = {1, 0, 3}, vint2 = {1, 2, 3};\n    auto vp1 = vint1.begin(), vp2 = vint2.begin();\n    auto endv1 = vint1.end(), endv2 = vint2.end();\n    if((endv1 - vp1) != (endv2 - vp2)){\n        cout &lt;&lt; &quot;These two vectors are different.&quot; &lt;&lt; std::endl;\n    }\n    else{\n        while(vp1 &lt; endv1 &amp;&amp; vp2 &lt; endv2 &amp;&amp; *vp1 == *vp2){\n            ++vp1;\n            ++vp2;\n        }\n        if(vp1 != endv1)cout &lt;&lt; &quot;These two vectors are different.&quot; &lt;&lt; std::endl;\n        else cout &lt;&lt; &quot;These two vectors are the same.&quot; &lt;&lt; std::endl;\n    }\n    return 0;\n}</code></pre></div>\n<h2 id=\"sec-16\">C风格字符串</h2>\n<p>将字符串存放在字符数组中并以空字符('\\0')结束。最好别用。</p>\n<h3 id=\"sec-17\">C标准库String函数(定义于Cstring头文件中)</h3>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>strlen(p); //返回p的长度\nstrcmp(p1, p2); //比较p1和p2是否相等, 相等返回0; 如果p1&gt;p2, 返回一个正值, 如果p1小于p2, 返回负值\nstrcat(p1, p2); //将p2附加到p1之后, 返回p1\nstrcpy(p1, p2); //将p2拷贝给p1, 返回p1</code></pre></div>\n<p>实际上p就是char<em>类型。 C风格字符串比较的是const char</em>的值。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>string s1 = &quot;A string example&quot;;\nstring s2 = &quot;A other string&quot;;\nif(s1 &lt; s2)//false;\n//等效于\nif(strcmp(c1, c2) &lt; 0);\n\nconst char ca1[] = &quot;A string example&quot;;\nconst char ca2[] = &quot;A different string&quot;;\nif(ca1 &lt; ca2)//未定义, 比较两个无关的地址\n\n//连接两个字符串\nstring largeStr = s1 + &quot; &quot; + s2;\n//ca1 + ca2相当于将两个指针相加,无意义\nstrcpy(largeStr, ca1);  //cal拷贝给largeStr\nstrcat(largeStr, &quot; &quot;);  //在largeStr的末尾加一个空格\nstrcat(largeStr, ca2);  //把ca2连接到largeStr后面\n//需要正确估计largeStr所需要的空间, 这种代码具有风险, 容易导致严重的安全泄露</code></pre></div>\n<h2 id=\"sec-18\">与旧代码的接口</h2>\n<h3 id=\"sec-19\">string对象与C风格字符串</h3>\n<p>任何出现字符串字面值的地方都可以用以空字符结束的字符数组替代。</p>\n<p>反过来不成立, string无法直接替代C风格字符串, 但可以用c_str成员函数来实现string转换C风格字符串。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>char *str = s;//错误\nconst char *str = s.c_str();</code></pre></div>\n<h3 id=\"sec-20\">使用数组初始化vector对象</h3>\n<p>数组可以用来初始化vector对象,但是vector对象不能用来初始化数组。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int int_arr[] = {0, 1, 2, 3, 4, 5};\nvector&lt;int&gt; ivec(begin(int_arr), end(int_arr));//用数组来初始化vector对象\nvector&lt;int&gt; subvec(int_arr + 1, int_arr + 4);//初始化部分对象(int_arr[1], int_arr[2], int_arr[3])</code></pre></div>\n<h2 id=\"sec-21\">多维数组</h2>\n<p>严格来说, C++语言中没有多维数组,通常说的多维数组实际上是数组的数组。当一个数组元素仍然是数组时, 一个维度表示数组本身大小, 另一个维度表示其元素(也是数组)的大小。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ia[3][4];//大小为3的数组,每个元素是含有4个整数的数组\nint arr[10][20][30] = {0};//将所有元素初始化为0</code></pre></div>\n<p>可以使用花括号括起来一组值初始化多维数组。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ia[3][4] = {\n    {0, 1, 2, 3},\n    {4, 5, 6, 7},\n    {8, 9, 10, 11},\n};</code></pre></div>\n<p>其中花括号非必须。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ia[3][4] = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11};</code></pre></div>\n<p>只初始化部分元素:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ia[3][4] = {{0}, {4}, {8}};\n//显示的初始化每行的首元素。\nint ia[3][4] = {0, 3, 6, 9};//剩余元素执行默认初始化。</code></pre></div>\n<h3 id=\"sec-22\">使用范围for语句处理多维数组</h3>\n<p>遍历ia</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>for(auto &amp;row : ia){\n    for(auto &amp;col : row)\n        cout &lt;&lt; col &lt;&lt; endl;\n}</code></pre></div>\n<p>在没有写操作的时候, 最好也选用引用类型作为循环控制变量。在上面的遍历中, 如果不使用引用程序将无法通过编译。因为外层循环时, 编译器会像其它数组一样, 将row视作是指向数组首元素的指针,也就是int*类型, 因此在内层循环时将会变成遍历一个指针, 这显然是非法的。因此外层循环必须是引用类型。</p>\n<h3 id=\"sec-23\">指针和多维数组</h3>\n<p>程序使用多维数组的名字时也会将其自动转换成指向数组首元素的指针。多维数组名转换得来的指针是指向第一个内层数组的指针。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ia[3][4];\nint (*p)[4] = ia;//指向的是第一个维度为4的数组\nint *ip[4];//整形指针的数组\np = &amp;ia[2];//指向ia的尾元素</code></pre></div>\n<p>使用auto 或者decltype可以尽可能避免在数组前添加指针类型。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>for(auto p = ia; p &lt; end(ia); ++p){\n    for(auto q = *p; q &lt; end(*p); q++)\n        cout &lt;&lt; *q &lt;&lt; &quot; &quot;;\n    cout &lt;&lt; endl;\n}</code></pre></div>\n<h3 id=\"sec-24\">类型别名简化多维数组的指针</h3>\n<p>将四个整数组成的数组类型命名为int_array。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>using int_array = int[4];//C11的类型别名声明\ntypedef int int_array[4];//等价的typedef声明\nfor(int_array *p = ia; p! = ia + 3; ++p){\n    for (int *q = *p; q!= *p + 4; ++q)\n        cout &lt;&lt; *q &lt;&lt; &#x27; &#x27;;\n        cout &lt;&lt; endl;\n}</code></pre></div>"
  },
  {
    "slug": "cpp-ch2",
    "date": "2025-01-15",
    "group": "cpp",
    "cat": "C++",
    "title": "C++ Primer 第二章笔记",
    "summary": "内置算术类型、指针与引用差异、顶层和底层 const 限定符。",
    "url": "post.html?slug=cpp-ch2",
    "toc": [
      {
        "id": "sec-1",
        "text": "二.基础变量和类型",
        "level": 2
      },
      {
        "id": "sec-2",
        "text": "基础变量",
        "level": 2
      },
      {
        "id": "sec-3",
        "text": "引用和指针",
        "level": 2
      },
      {
        "id": "sec-4",
        "text": "引用",
        "level": 3
      },
      {
        "id": "sec-5",
        "text": "指针",
        "level": 3
      },
      {
        "id": "sec-6",
        "text": "引用和指针的区别",
        "level": 3
      },
      {
        "id": "sec-7",
        "text": "const限定符",
        "level": 2
      },
      {
        "id": "sec-8",
        "text": "引用与const",
        "level": 3
      },
      {
        "id": "sec-9",
        "text": "指针与const",
        "level": 3
      },
      {
        "id": "sec-10",
        "text": "constexpr和常量表达式",
        "level": 2
      },
      {
        "id": "sec-11",
        "text": "处理类型",
        "level": 2
      },
      {
        "id": "sec-12",
        "text": "类型别名",
        "level": 3
      },
      {
        "id": "sec-13",
        "text": "auto类型说明符",
        "level": 3
      },
      {
        "id": "sec-14",
        "text": "decltype类型指示符",
        "level": 3
      },
      {
        "id": "sec-15",
        "text": "auto与decltype的区别",
        "level": 3
      },
      {
        "id": "sec-16",
        "text": "自定义数据结构",
        "level": 2
      },
      {
        "id": "sec-17",
        "text": "简单类的初步定义",
        "level": 3
      },
      {
        "id": "sec-18",
        "text": "使用类",
        "level": 3
      },
      {
        "id": "sec-19",
        "text": "编写头文件",
        "level": 3
      }
    ],
    "html": "<p>用于个人学习笔记使用,可能会存在许多错误与模糊的地方。</p>\n<h2 id=\"sec-1\">二.基础变量和类型</h2>\n<h2 id=\"sec-2\">基础变量</h2>\n<p>浮点数字面值 3.14159 或 3.14159E0,其中E0为科学计数法表示指数,E0表示指数为0。</p>\n<p>C++规定的转义序列: 换行符\\n    横向制表符\\t    报警(响铃)符\\a  反斜线\\\\    回车符\\r    略</p>\n<p>Latin-1字符集 \\(3位八进制数或X+多个六进制数)</p>\n<p>L'a'宽字符型字面值 wchar_t 3.14159L long double</p>\n<p>对象是指一块能存储数据并具有某种类型的内存空间。</p>\n<p>C++中初始化不等同于赋值。</p>\n<p>int a{ld}列表初始化。 列表初始化存在丢失信息的风险时将会报错。</p>\n<p>//page 67</p>\n<h2 id=\"sec-3\">引用和指针</h2>\n<h3 id=\"sec-4\">引用</h3>\n<p>引用即别名,引用非对象。 引用的使用:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int &amp;j;//error\nint &amp;j = 1;//error \nint &amp;i = j;\ni = 1;//j = 1;</code></pre></div>\n<h3 id=\"sec-5\">指针</h3>\n<p>指针指向对象, 引用非对象,因此无法定义指向对象的指针。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int ival = 42;\nint *p = &amp;ival;//&amp;为取地址符\ncout &lt;&lt; *p;//&amp;为解引用符,输出p指针指向地址上的内容</code></pre></div>\n<p>C++11以后,空指针最好用nullptr而非NULL,尽量初始化所有的指针。 如果指针具有合法值,就能在条件表达式当中采用算术值为条件。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int val = 1024;\nint *pi = 0;\nint *pi2 = &amp;val;\nif(pi)//false\nif(pi2)//true</code></pre></div>\n<p>void* 指针</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int* a,b;\nint *A, *B;</code></pre></div>\n<h3 id=\"sec-6\">引用和指针的区别</h3>\n<p>一旦定义了引用,就无法令其再绑定到另外的对象,之后每次使用那个引用都是访问它最初绑定的对象。</p>\n<p>引用本身不是一个对象,但是指向引用的指针是一个对象,因此可以引用指向引用的指针。如</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int *ip, &amp;i = ip;//i为ip指针的引用</code></pre></div>\n<h2 id=\"sec-7\">const限定符</h2>\n<p>const可以将一个变量的类型加以限定。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>const int i = 1;</code></pre></div>\n<p>默认情况下,const仅文件内有效。对于const变脸的声明与定义添加extern关键字就可以只用定义一次:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>extern const int bufsize = fcn();//定义并初始化\nextern const int bufsize;//头文件</code></pre></div>\n<h3 id=\"sec-8\">引用与const</h3>\n<p>const也可以进行引用</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>const int i = 10086;\nconst int &amp;is = i;</code></pre></div>\n<p>常量引用绑定非常量对象是合法的:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>double a = 3.14;\nconst int &amp;a1 = a;</code></pre></div>\n<p>这个操作是合法的,然而不允许通过a1改变a的值。如果该变量可以转换成const对应的类型,则编译器会生成一个临时量来实现对象的绑定。其间编译器会将上述代码变为以下形式:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>const int temp = a;\nconst int &amp;a1 = temp;</code></pre></div>\n<h3 id=\"sec-9\">指针与const</h3>\n<p>指向常量的指针(pointer to const)不能改变其所指向对象的值,但是可以指向常量。它会“自以为”指向了一个常量。普通变量指针不能指向常量:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>const double pi = 3.14;\ndouble pp = 3.14;\nconst double* p1 = &amp;pi, p2 = &amp;pp;//合法\ndouble *p0 = &amp;pi;//不合法</code></pre></div>\n<p>顶层const:指针本身是常量。底层const:指针所指对象为常量。</p>\n<h2 id=\"sec-10\">constexpr和常量表达式</h2>\n<p>常量表达式指值不会改变且在编译过程就能得到计算结果的表达式。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>constexpr int mf = 20;\nconstexpr int m = mf + 1;\nconstexpr int sz = size();//size定义为constexpr函数才是正确的声明语句</code></pre></div>\n<p>constex将变量认定为一个常量表达式,声明为constexpr的变量初始值一定是常量,且constexpr函数也应该足够简单,所以可以在编译环节就能获取到。constexpr指针初始值只能为nullptr或者0,或者是存储与某个固定地址中的对象。</p>\n<h2 id=\"sec-11\">处理类型</h2>\n<h3 id=\"sec-12\">类型别名</h3>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>typedef double wages;//传统方法\nusing SI =  Sales_items;//别名声明</code></pre></div>\n<h3 id=\"sec-13\">auto类型说明符</h3>\n<p>auto让编译器来分析表达式所属于的类型,auto初始化中所有变量的基本数据类型必须一样。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>auto item = val1 + val2;//item会根据val1和val的类型来自动确定变量类型。\nauto i = 0, *p = &amp;i;//正确\nauto j = 0, pi = 3.14;//错误 </code></pre></div>\n<h3 id=\"sec-14\">decltype类型指示符</h3>\n<p>decltype允许变量通过操作数确定变量的类型,但是却不实际计算表达式的值。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>decltype(f()) sum = x; //sum的类型为f()返回的类型</code></pre></div>\n<p>此时编译器只会调用f()的返回值类型,并不会完整调用f()函数。如果操作数的类型是一个常量的话,需要进行初始化。 当操作数为引用时,decltype()的结果也将会是引用类型。若想让结果类型为引用的所指类型,可以将引用作为表达式的一部分。例如:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int i = 42, *p = &amp;i, &amp;r = i;\ndecltype(r + 0) b;\ndecltype(*p) c;//错误, int&amp;需要初始化。</code></pre></div>\n<p>当表达式内容是解引用操作时,decltype将会得到引用类型。 在decltype中,变量名不加括号将会得到变量的类型,如果加上一层或多层,就会被视作表达式,变量是一种可以作为赋值语句左值的特殊表达式,此时decltype得到引用类型。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>decltype((i)) d;//int&amp;,此时是引用类型,需要初始化\ndecltype(i) e;//int</code></pre></div>\n<p>双层括号的情况下,得到的结果永远是引用,单层括号只有在操作数本身是一个引用时才会是引用。</p>\n<blockquote>头文件：#include<typeinfo><br>获取变量类型名称: typeid(变量).name()<br>返回值取决于编辑器</blockquote>\n<p>练习题</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#include&lt;iostream&gt;\n#include&lt;typeinfo&gt;\nint main(){\n    int a = 3, b = 4;\n    decltype(a) c = a;\n    decltype(a = b) d = a;\n    std::cout &lt;&lt; &quot;a(&quot; &lt;&lt; typeid(a).name() &lt;&lt; &quot;)=&quot; &lt;&lt; a &lt;&lt;std::endl;\n    std::cout &lt;&lt; &quot;b(&quot; &lt;&lt; typeid(b).name() &lt;&lt; &quot;)=&quot; &lt;&lt; b &lt;&lt;std::endl;\n    std::cout &lt;&lt; &quot;c(&quot; &lt;&lt; typeid(c).name() &lt;&lt; &quot;)=&quot; &lt;&lt; c &lt;&lt;std::endl;\n    std::cout &lt;&lt; &quot;d(&quot; &lt;&lt; typeid(d).name() &lt;&lt; &quot;)=&quot; &lt;&lt; d &lt;&lt;std::endl;\n    return 0;\n    //a = 4(int), b = 4(int), c = 4(int) d = 4(int);\n    其中(a = b)返回的是对a的左值引用，因此d是引用类型。\n}</code></pre></div>\n<h3 id=\"sec-15\">auto与decltype的区别</h3>\n<p>|特性|decltype|auto| |:---|:---:|:---:| |用法|推导表达式类型，<strong>不进行初始化</strong>|推导变量类型，<strong>进行初始化</strong>| |推导依据|基于表达式或变量的静态类型|基于初始化表达式的实际类型| |适用范围|用于任何表达式|仅可用于变量| |引用与修饰符|可<strong>保留引用与const修饰符</strong>|通常<strong>忽略顶层const和引用修饰符</strong>|</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>int x = 42\ndecltype(auto) a = (x);//a为&amp;int\nauto b = (x);//b为int</code></pre></div>\n<h2 id=\"sec-16\">自定义数据结构</h2>\n<h3 id=\"sec-17\">简单类的初步定义</h3>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>struct Sales_data{\n    std:: string bookIbsn;\n    unsigned sold_num = 0;\n    double revenue = 0;\n};//没有初始值的成员将会被默认初始化\nSakes_data accum, trans, *salesptr;//类与对象的定义也可以放一起写</code></pre></div>\n<h3 id=\"sec-18\">使用类</h3>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#include&lt;iostream&gt;\n#include&lt;string&gt;\n#include&quot;Sales_data.h&quot;\nint main(){\n    Sales_data data1, data2;\n    int price;\n    std::cin &gt;&gt; data1.bookIbsn &gt;&gt; data1.sold_num &gt;&gt; price;\n    data1.revenue = price * data1.sold_num;\n    std::cin &gt;&gt; data2.bookIbsn &gt;&gt; data2.sold_num &gt;&gt; price;\n    data2.revenue = price * data2.sold_num;//分别计算两个对象的总金额\n    if(data1.bookIbsn == data2.bookIbsn){//判断是否为相同的IBSN\n        unsigned totalcnt = data1.sold_num + data2.sold_num;\n        double totalrevenue = data1.revenue + data2.revenue;\n        if(totalcnt != 0)\n            std::cout &lt;&lt; &quot;Sold &quot; &lt;&lt; totalcnt &lt;&lt; std::endl &lt;&lt;&quot;Earned a total of &quot;&lt;&lt; totalrevenue &lt;&lt; std::endl;\n        else\n           std::cout &lt;&lt; &quot;No sales&quot; &lt;&lt; std::endl;\n        return 0;\n    }\n    else{\n        std::cerr &lt;&lt; &quot;Data should refer to the same Ibsn&quot; &lt;&lt; std::endl;\n        return -1;\n    }//处理错误情况\n}</code></pre></div>\n<h3 id=\"sec-19\">编写头文件</h3>\n<p>头文件保护符依赖于预处理变量。当变量已定义#ifdef为真,变量未定义时#ifndef为真;再用#define将名称设置为预处理变量,检查结果为真将会执行后续操作直到#endif为止。这样可以避免重复包含的发生。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>#ifndef SALES_DATA_H //未定义是为真\n#define SALES_DATA_H //定义防止重复包含该头文件\n#include &lt;string&gt;\nstruct Sales_data {\n    std::string bookIbsn;\n    unsigned sold_num = 0;\n    double revenue = 0;\n};\n#endif //执行到#endif</code></pre></div>"
  },
  {
    "slug": "blog-update",
    "date": "2025-01-08",
    "group": "notes",
    "cat": "随笔",
    "title": "博客更新记录",
    "summary": "调整博客头图样式，并接入基于 GitHub Issues 的 Utterances 评论。",
    "url": "post.html?slug=blog-update",
    "toc": [
      {
        "id": "sec-1",
        "text": "页面头图更换",
        "level": 3
      },
      {
        "id": "sec-2",
        "text": "评论功能的实现",
        "level": 3
      },
      {
        "id": "sec-3",
        "text": "未来可能的友联",
        "level": 3
      },
      {
        "id": "sec-4",
        "text": "关于页完善",
        "level": 3
      }
    ],
    "html": "<p>在忙了一段时间后，花了一下午捣鼓了blog。</p>\n<h3 id=\"sec-1\">页面头图更换</h3>\n<p>将页面头图换成了暗喻幻想中的旅途画卷。在游玩的时候就感觉印象深刻，这个地方atlus做的还是非常好的，非常的好看。</p>\n<h3 id=\"sec-2\">评论功能的实现</h3>\n<p>在折腾了快两个小时gitalk无果之后选择了<a href=\"https://github.com/apps/utterances\" target=\"_blank\" rel=\"noopener\">Utterances</a>。 安装Utterances app后，在GitHub端配置选择Repository的用户名和仓库名称（blog的仓库，例如我的是 meltlis/meltlis.github.io），之后依次是issues与posts的映射关系还有评论的issues的label，全部默认就行。最后就是选择喜好的Theme。 最后在本地_config.yml对照配置就完成了。记得将comments enable并选择Utterances。 配置如下:</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CODE</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>utterances:\n  repo: (YourUserName/YourRepositoryName)\n  issue_term: pathname\n  label: utterances\n  theme: github-light\n  theme_dark: github-dark</code></pre></div>\n<h3 id=\"sec-3\">未来可能的友联</h3>\n<p>依照Fluid文档完成了折跃门部分，可以找博客主索要或者互加友联。</p>\n<h3 id=\"sec-4\">关于页完善</h3>\n<p>依照Fluid文档完成了关于页的简介。</p>"
  },
  {
    "slug": "lc-3280",
    "date": "2025-01-01",
    "group": "cpp",
    "cat": "算法",
    "title": "每日一题：日期转二进制",
    "summary": "LeetCode 3280 字符串分段解析与位运算二进制转换。",
    "url": "post.html?slug=lc-3280",
    "toc": [],
    "html": "<p>新年第一题，难度简单，虽然不知道二进制的库函数但手搓秒了。</p>\n<p><a href=\"https://leetcode.cn/problems/convert-date-to-binary/description/ &quot;跳转至题目&quot;\" target=\"_blank\" rel=\"noopener\">3280.将日期转换为二进制表示</a></p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CPP</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>class Solution {\npublic:\n    string convertDateToBinary(string date) {\n        string return_date, temp;\n        int i = 0, num, len = date.size();\n        for(int j = 0; j &lt; 3; j++){\n            num = 0;\n            while (i &lt; len &amp;&amp; date[i] != &#x27;-&#x27;){\n                num = num * 10 + (date[i]-&#x27;0&#x27;);\n                ++i;\n            }\n            while(num &gt; 0){\n                temp += (num % 2 + &#x27;0&#x27;);\n                num /= 2;\n            }   \n            for(int k = temp.size()-1; k &gt;=0; k--){\n                return_date += temp[k];\n            }\n            temp = &quot;&quot;;\n            if (j != 2){\n                return_date += &#x27;-&#x27;;\n            }\n            i++;\n        }\n        return return_date;\n    }\n};</code></pre></div>\n<figure class=\"diagram-box\"><img src=\"image/lc20250101.png\" title=\"结果\" alt=\"图片\" loading=\"lazy\"><figcaption>图片</figcaption></figure>"
  },
  {
    "slug": "blog-launch",
    "date": "2024-12-31",
    "group": "notes",
    "cat": "随笔",
    "title": "博客上线",
    "summary": "个人博客部署到 GitHub Pages 的第一篇记录。",
    "url": "post.html?slug=blog-launch",
    "toc": [],
    "html": "<p>meltlis搭建的博客已经悄悄上线了！现已挂载在GitHub上。</p>\n<p>总之在2025年以前能够在互联网上看到这篇文章了！ 目前这里什么都没有。</p>"
  },
  {
    "slug": "cpp-unordered",
    "date": "2024-01-30",
    "group": "cpp",
    "cat": "C++",
    "title": "C++ STL unordered 容器总结",
    "summary": "unordered_set / unordered_map 哈希桶结构、冲突处理与常用接口。",
    "url": "post.html?slug=cpp-unordered",
    "toc": [
      {
        "id": "sec-1",
        "text": "1.unordered_set & unoderded_map",
        "level": 2
      },
      {
        "id": "sec-3",
        "text": "2.operator()与.at()方法的区别",
        "level": 2
      },
      {
        "id": "sec-4",
        "text": "3.auto&[a, b]：n与auto& n:pair",
        "level": 2
      }
    ],
    "html": "<p>很早以前写的。</p>\n<h2 id=\"sec-1\">1.unordered_set & unoderded_map</h2>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CPP</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>unordered_set(int(hashvalue))hashname</code></pre></div>\n<p>仅存储value不存储key(=0or1)。</p>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>CPP</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>unordered_map(int(hashkey),int(hashvalue))hashname</code></pre></div>\n<p>存储value与key</p>\n<h3 id=\"sec-2\">使用例 力扣第2670题</h3>\n<blockquote>给你一个下标从 0 开始的数组 nums ，数组长度为 n 。<br>nums 的 不同元素数目差 数组可以用一个长度为 n 的数组 diff 表示，其中 diff[i] 等于前缀 nums[0, ..., i] 中不同元素的数目 减去 后缀 nums[i + 1, ..., n - 1] 中不同元素的数目。<br>返回 nums 的 不同元素数目差 数组。<br>注意 nums[i, ..., j] 表示 nums 的一个从下标 i 开始到下标 j 结束的子数组（包含下标 i 和 j 对应元素）。特别需要说明的是，如果 i > j ，则 nums[i, ..., j] 表示一个空子数组。</blockquote>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>C++</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>    vector&lt;int&gt; distinctDifferenceArray(vector&lt;int&gt;&amp; nums) {\n        int i, j, len = nums.size(), a =0;\n        unordered_map&lt;int,int&gt; nums1;\n        unordered_map&lt;int,int&gt; nums2;\n        vector&lt;int&gt; ans(len);\n        for(i = 0; i &lt; len; i++){\n            if(!nums2[nums[i]]){\n                nums2[nums[i]]++;\n                a--;\n            }\n            else nums2[nums[i]]++;\n        }\n        for(i = 0; i &lt; len; i++){\n            if(nums2[nums[i]]){\n                nums2[nums[i]]--;\n                if(!nums2[nums[i]])a++;\n            }\n            if(!nums1[nums[i]]){\n                a++;\n                nums1[nums[i]]++;\n            }\n            ans[i] = a;\n        }\n        return ans;\n    }</code></pre></div>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>C++</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>    vector&lt;int&gt; distinctDifferenceArray(vector&lt;int&gt;&amp; nums) {\n        int i, j, len = nums.size(), a = 0;\n        unordered_set&lt;int&gt; num;\n        vector&lt;int&gt; ans(len,0);\n        for(i = len -1; i &gt; 0; --i){\n            num.insert(nums[i]);\n            ans[i - 1] -= num.size();\n        }\n        num.clear();\n        for(i = 0; i &lt; len; i++){\n            num.insert(nums[i]);\n            ans[i] += num.size();\n        }\n        return ans;\n    }</code></pre></div>\n<h2 id=\"sec-3\">2.operator()与.at()方法的区别</h2>\n<div class=\"code-card\"><div class=\"code-card-bar\"><span>C++</span><button type=\"button\" class=\"copy-code-btn\" data-copy-code>复制</button></div><pre><code>cout&lt;&lt;hashname[hashkey]&lt;&lt;&quot; &quot;&lt;&lt;hashname.at(hashkey);</code></pre></div>\n<p>都用于输出输出hash对应key的值。区别在于当key不存在时，at()会抛出了超出范围的异常，而operator []会用默认值进行初始化，例`<code>hashname.at(noexisthashkey); //error hashname[noexisthashkey];</code>` 创建一个值为默认值0，键为noexisthashkey的对</p>\n<h2 id=\"sec-4\">3.auto&[a, b]：n与auto& n:pair</h2>\n<p>`<code>for(auto&amp;[a, b]:n)</code><code>与</code><code>for(auto&amp; n:pair)</code>`均为遍历键对。 前者a为键，b为键值。而后者通过n.first访问键，n.second访问键值</p>"
  }
];
