---
title: "可重光照 3DGS 实时全局光照渲染器"
date: 2025-11-01T00:00:00+08:00
period: "2025.11 — 至今"
role: "核心开发 · Vulkan 实时端"
categories:
  - 图形学
  - Vulkan 实时渲染
tags:
  - 3DGS
  - Vulkan
  - Global Illumination
  - Ray Tracing
highlight: true
video: "video/apb-gs-gi.mp4"
poster: "image/apb-gs/poster.jpg"
summary: "基于 C++ / Vulkan 1.3 / GLSL 构建支持完整路径追踪与多跳实时 GI 的独立 3DGS 渲染器；设计共享 BLAS 与反照率解耦的拉格朗日逐高斯辐照度缓存，RTX 4090 1080p 下 201 万高斯场景达 105–109 FPS。"
---

核心开发 · *Vulkan 实时端*（2025.11 — 至今）。基于 C++ / Vulkan 1.3 / GLSL 构建支持完整路径追踪与实时全局光照（GI）的可重光照 3D Gaussian Splatting 独立渲染器。

<!--more-->

## 实机交互演示

演示包含近场面积光实时拖拽、多跳全局光照阴影、资产在线替换与刚体旋转、反照率与粗糙度实时编辑，以及 Mip-NeRF 360 大规模场景多光源夜景实时全局光照（1080p 1× 实时录制）。

## 混合计算与路径追踪管线

- 基于 **C++ / Vulkan 1.3 / GLSL** 构建支持完整路径追踪与实时 GI 的独立渲染器；
- 以分块 **Compute Shader** 实现软主光线光栅化与运动矢量（Motion Vector）导出；
- 结合 **Inline Hardware Ray Query** 追踪 3DGS 硬件加速结构计算动态阴影与间接光；
- 采用分层 **RIS-NEE** 与漫反射–GGX 采样查询辐照度缓存。

## 加速结构与拉格朗日缓存

- **C++ 端管理 Vulkan 光追加速结构**：多高斯共享单一 BLAS，刚体运动仅更新 TLAS 免重建几何；
- **反照率解耦的拉格朗日逐高斯辐照度缓存**：缓存随刚体协同运动，运动物体保留光照历史，且支持实时修改材质（Albedo / Roughness）免重建 BVH。

## 时空重建与实时性能

- **时空滤波累积**：GLSL 实现多跳 GI 跨帧累积，以 **SVGF** 与 **TAA** 抑制阴影噪点及刚体运动拖影；
- **201 万高斯交互场景（Pavilion）**：RTX 4090 1080p 下达 **105–109 FPS**（环境光与面光源，刚体运动 **86 FPS**）；
- **Mip-NeRF 360 基准**：均 **104.9 FPS** / `3.13 GiB` 显存，较 **GS-IR**（CVPR 2024，`15.9 FPS`）快 **6.6×**，同平台较 **3DGS-GI**（TVCG 2026）同类随机光追快 **2.0–3.2×**。
