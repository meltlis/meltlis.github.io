---
title: "macos上的Piccolo引擎点光源实现"
date: 2026-04-01T16:34:47+08:00
authors:
  - me
categories:
  - 图形学
  - 引擎开发
  - GAMES104
tags:
  - 图形学
  - 引擎开发
  - GAMES104
toc: true
math: false
summary: 在mac上爆改Piccolo使之恢复阴影。
---
在mac上爆改Piccolo使之恢复阴影。
<!--more-->
## 起因
Piccolo引擎————GAMES104推出的开源游戏引擎，作为一个学习游戏引擎技术的游乐场，提供了Windows，Linux，MacOS的构建版本————原本应该是这样的。但是在M系列芯片的Mac上却会有构建失败的问题。
参考 https://github.com/BoomingTech/Piccolo/pull/509 解决了构建失败的问题后，MacOS版本的Piccolo却会出现一个新的问题：没有阴影。
![图源issue页面原图](images/cb8d6971235fc3d0f70a7394da52b1aa.png)
起初我以为是我操作有误出现了这样的问题，后来发现这并非个例。
## 开始解决
查看vulkan相关的设置。
```cpp
#if defined(__GNUC__) && defined(__MACH__)
      m_enable_point_light_shadow = false;
  #else
      m_enable_point_light_shadow = true;
  #endif
```
在引擎最开始的设置当中，检测到为mac设备就会强制把点光源阴影给设置成false，也就是关掉，既然如此，那我就先设置成true试试。
```cpp
#if defined(__GNUC__) && defined(__MACH__)
      m_enable_point_light_shadow = true;
  #else
      m_enable_point_light_shadow = true;
  #endif
```
于是就报错了。
然后就开始寻找更深层的原因：为什么mac就不可以启动点光源阴影。
## Shadow
首先我们来回顾一下现代游戏引擎中的点光源阴影是怎么实现的：
![GAMES202](images/image.png)
现代游戏的点光源阴影生成，是一个2-pass Algorithm。首先，我们从点光源出发渲染一张深度图。到了渲染画面的时候，从人眼（也就是摄像机）出发，直到shading point，我们获取shading point到光源的距离，用这个距离与之前获取的深度图进行对比，也就是光源朝shading point进行采样。如果对应的深度小于这个距离，就意味着光源到着色点中间有阻挡，自然也就产生了阴影。这就是最基本的Shadow mapping。

前面我们提到了，我们需要获取一张深度图，从而来存储点光源到shading point之间障碍物（或者没有）的距离。很朴素的想法就是，用一个正方体来包裹住点光源，然后用正方体的每个面代表对应方向点光源映射的深度图。然而在Piccolo中，Shadow mapping的绘制采用了一种取巧的方法，但正是这种方法导致了Piccolo在mac当中绘制阴影的失效。

## Dual Paraboloid Mapping and Geometry shader


